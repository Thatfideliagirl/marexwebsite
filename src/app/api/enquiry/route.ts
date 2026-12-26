import { NextResponse } from "next/server";
import { db } from "@/lib/server/supabase";
import { sendMail, shell, esc, notifyTo } from "@/lib/server/mail";
import { lines } from "@/config/site";
import { screen } from "@/lib/server/shield";

// Receives quote / contact / crew enquiries (JSON, or multipart for crew applications with files).
// Saves to Supabase, stores files privately, emails the MAREX inbox and acknowledges the sender.

const SITE = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://marexwebsite.vercel.app";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FILE = 4 * 1024 * 1024; // Vercel caps a request body at about 4.5 MB
const OK_TYPES = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "image/jpeg", "image/png"];
const LABEL: Record<string, string> = { quote: "Quote request", contact: "Message", crew: "Crew application" };

function clip(v: unknown, n = 4000) { return String(v ?? "").trim().slice(0, n); }

export async function POST(req: Request) {
  let body: Record<string, unknown> = {};
  const files: File[] = [];
  const type = req.headers.get("content-type") ?? "";
  try {
    if (type.includes("multipart/form-data")) {
      const fd = await req.formData();
      fd.forEach((v, k) => {
        if (v instanceof File) { if (v.size > 0) files.push(v); }
        else if (k.endsWith("[]")) ((body[k.slice(0, -2)] ??= []) as string[]).push(v);
        else body[k] = v;
      });
    } else body = (await req.json()) ?? {};
  } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }

  const kind = ["quote", "contact", "crew"].includes(String(body.kind)) ? String(body.kind) : "contact";
  const name = clip(body.name, 200), email = clip(body.email, 254).toLowerCase();
  if (!name || !EMAIL.test(email)) return NextResponse.json({ error: "Name and a valid email are required." }, { status: 400 });

  const supa = db();
  const verdict = await screen(req, body, { scope: "enquiry", supa, email });
  if (verdict && "drop" in verdict) return NextResponse.json({ ok: true, ref: `MRX-${kind === "quote" ? "Q" : kind === "crew" ? "C" : "E"}-${Math.random().toString(36).slice(2, 8).toUpperCase()}` });
  if (verdict) return NextResponse.json({ error: verdict.limit }, { status: 429 });
  for (const f of files) {
    if (f.size > MAX_FILE) return NextResponse.json({ error: `${f.name} is over 4 MB.` }, { status: 413 });
    if (!OK_TYPES.includes(f.type)) return NextResponse.json({ error: `${f.name} must be PDF, Word, JPG or PNG.` }, { status: 415 });
  }

  const prefix = kind === "quote" ? "Q" : kind === "crew" ? "C" : "E";
  const ref = `MRX-${prefix}-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.random().toString(36).slice(2, 4).toUpperCase()}`;

  const skip = new Set(["kind", "name", "email", "phone", "company", "message", "consent", "company_website", "service", "_t"]);
  const details: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(body)) if (!skip.has(k) && v !== "" && v != null) details[k.replace(/\[\]$/, "")] = Array.isArray(v) ? v.map((x) => clip(x, 200)) : clip(v);

  const paths: string[] = [];
  let id = "";
  if (supa) {
    for (const f of files) {
      const safe = f.name.replace(/[^\w.\-]+/g, "_").slice(-80);
      const path = `${ref}/${Date.now()}-${safe}`;
      const { error } = await supa.storage.from("applications").upload(path, f, { contentType: f.type, upsert: false });
      if (error) { console.error("upload", error); return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 }); }
      paths.push(path);
    }
    const { data: saved, error } = await supa.from("enquiries").insert({
      ref, kind, service: body.service ? clip(body.service, 40) : null, name, email,
      phone: clip(body.phone, 60) || null, company: clip(body.company, 200) || null,
      message: clip(body.message) || null, details, files: paths,
    }).select("id").single();
    id = saved?.id ?? "";
    if (error) { console.error("insert", error); return NextResponse.json({ error: "We couldn't save that. Please try again." }, { status: 500 }); }
  } else console.warn("Supabase keys missing: enquiry not stored", ref);

  const service = lines.find((l) => l.slug === body.service)?.kicker ?? (body.service ? String(body.service) : "");
  const rows = [["Reference", ref], ["Name", name], ["Email", email], ["Phone", clip(body.phone)], ["Company", clip(body.company)], ["Service", service], ["Message", clip(body.message)],
    ...Object.entries(details).map(([k, v]) => [k.replace(/_/g, " "), Array.isArray(v) ? v.join(", ") : String(v)]),
    ...(paths.length ? [["Files", `${paths.length} attached. Open them in the admin.`]] : [])]
    .filter(([, v]) => v);
  const table = `<table style="border-collapse:collapse;width:100%">${rows.map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#475467;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0">${esc(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>`;

  // Automatic emails can be switched off on the admin Templates page (to save the daily email limit).
  const { data: pref } = (await supa?.from("site_settings").select("key,value").in("key", ["mail_alert", "mail_thanks"])) ?? {};
  const off = new Set((pref ?? []).filter((r) => r.value === "off").map((r) => r.key));
  const [alerted, thanked] = await Promise.all([
    off.has("mail_alert") ? null : sendMail({ to: await notifyTo(), replyTo: email, subject: `${LABEL[kind]} ${ref} from ${name}`, html: shell(`New ${LABEL[kind].toLowerCase()}`, table + (id ? `<p style="margin-top:20px"><a href="${SITE}/admin/${kind === "crew" ? "applications" : "enquiries"}?id=${id}" style="display:inline-block;background:#e0b85c;color:#0a1a2f;padding:12px 20px;border-radius:99px;font-weight:700;text-decoration:none">Open in the MAREX admin</a></p>` : "")) }),
    off.has("mail_thanks") ? null : sendMail({ to: email, subject: `We have your ${LABEL[kind].toLowerCase()} (${ref})`, html: shell(`Thank you, ${name.split(" ")[0]}.`,
      `<p>We have received your ${esc(LABEL[kind].toLowerCase())}. Your reference is <strong>${ref}</strong>. Keep it handy if you contact us about this.</p><p>Someone from MAREX will reply shortly.</p>`) }),
  ]);
  // If the daily email limit stopped the thank-you, flag it so the admin can send it by hand.
  if (supa && id && (thanked === false || alerted === false)) {
    await supa.from("enquiries").update({ details: { ...details, ...(thanked === false ? { _thanks: "not_sent" } : {}), ...(alerted === false ? { _alert: "not_sent" } : {}) } }).eq("id", id);
  }

  return NextResponse.json({ ok: true, ref });
}
