"use server";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/server/supabase";
import { requireAdmin, logActivity, authClient, DEMO, type Admin } from "@/lib/server/session";
import { sendMail, shell, esc, textToHtml, notifyTo } from "@/lib/server/mail";
import { getTemplates, type Template } from "@/lib/server/admin-data";

// Every admin change goes through here: checks the person is signed in, writes with the
// server key, records who did it, and refreshes the public pages that show it.

export type Result = { ok: boolean; message: string; link?: string };
const s = (f: FormData, k: string, n = 4000) => String(f.get(k) ?? "").trim().slice(0, n);

async function guard(ownerOnly = false): Promise<{ me: Admin; supa: NonNullable<ReturnType<typeof db>> } | Result> {
  let me: Admin;
  try { me = await requireAdmin(ownerOnly); } catch (e) { return { ok: false, message: (e as Error).message }; }
  if (DEMO) return { ok: true, message: "Saved (demo preview, nothing stored)." };
  const supa = db();
  if (!supa) return { ok: false, message: "The database is not connected." };
  return { me, supa };
}
const done = (message = "Saved."): Result => { refresh(); return { ok: true, message }; };

async function upload(supa: NonNullable<ReturnType<typeof db>>, file: File | null, folder: string) {
  if (!file || !file.size) return null;
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Photos must be JPG, PNG or WebP.");
  if (file.size > 4 * 1024 * 1024) throw new Error("Photos must be under 4 MB.");
  const path = `${folder}/${Date.now()}-${file.name.replace(/[^\w.\-]+/g, "_").slice(-60)}`;
  const { error } = await supa.storage.from("media").upload(path, file, { contentType: file.type });
  if (error) throw new Error("Photo upload failed.");
  return supa.storage.from("media").getPublicUrl(path).data.publicUrl;
}

// ---------- enquiries and applications ----------
export async function updateEnquiry(_: Result | null, f: FormData): Promise<Result> {
  const g = await guard(); if ("ok" in g) return g;
  const id = s(f, "id"), status = s(f, "status"), notes = s(f, "notes");
  const { data, error } = await g.supa.from("enquiries").update({ status, admin_notes: notes || null }).eq("id", id).select("name,ref").single();
  if (error) return { ok: false, message: "Could not save." };
  await logActivity(g.me, "Updated an enquiry", `${data.name} · ${data.ref} · ${status.replace("_", " ")}`);
  return done();
}

export async function deleteEnquiry(f: FormData) {
  const g = await guard(); if ("ok" in g) return;
  const id = s(f, "id");
  const { data } = await g.supa.from("enquiries").select("name,ref,kind,files").eq("id", id).single();
  if (data?.files?.length) await g.supa.storage.from("applications").remove(data.files);
  await g.supa.from("enquiries").delete().eq("id", id);
  await logActivity(g.me, data?.kind === "crew" ? "Deleted a crew application" : "Deleted an enquiry", data ? `${data.name} · ${data.ref}` : "");
  redirect(data?.kind === "crew" ? "/admin/applications" : "/admin/enquiries");
}

// Sends a reply to the person who wrote in, from the MAREX address. Replies come back to the MAREX inbox.
export async function sendReply(_: Result | null, f: FormData): Promise<Result> {
  const g = await guard(); if ("ok" in g) return g;
  const id = s(f, "id"), subject = s(f, "subject", 200), body = s(f, "body", 20000);
  if (!subject || !body) return { ok: false, message: "Add a subject and a message." };
  if (/\[[^\]]*(here|date|list)[^\]]*\]/i.test(body)) return { ok: false, message: "Fill in the parts in [square brackets] before sending." };
  const { data: e } = await g.supa.from("enquiries").select("email,name,ref,status,admin_notes").eq("id", id).single();
  if (!e) return { ok: false, message: "Enquiry not found." };
  const inbox = await notifyTo();
  const copy = f.get("copy") === "on" && inbox ? inbox : undefined;
  const sent = await sendMail({ to: e.email, subject, html: shell("", textToHtml(body)), cc: copy });
  if (!sent) return { ok: false, message: "The email didn't send. Check the daily limit in Resend, or use Open in Gmail instead." };
  const stamp = new Date().toLocaleString("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const note = `Replied by email on ${stamp} (${g.me.name}): "${subject}"`;
  await g.supa.from("enquiries").update({ status: ["new", "in_progress"].includes(e.status) ? (e.status === "new" && f.get("crew") ? "contacted" : "answered") : e.status, admin_notes: [e.admin_notes, note].filter(Boolean).join("\n") }).eq("id", id);
  await logActivity(g.me, "Replied by email", `${e.name} · ${e.ref}`);
  return done(`Sent to ${e.email}${copy ? `, with a copy to ${copy}` : ""}.`);
}

// Emails every active subscriber, 100 per request (Resend's batch size).
export async function sendBroadcast(_: Result | null, f: FormData): Promise<Result> {
  const g = await guard(); if ("ok" in g) return g;
  const subject = s(f, "subject", 200), body = s(f, "body", 20000);
  if (!subject || !body) return { ok: false, message: "Add a subject and a message." };
  if (/\[[^\]]*(here|date|list)[^\]]*\]/i.test(body)) return { ok: false, message: "Fill in the parts in [square brackets] before sending." };
  const sent = await emailSubscribers(g.supa, { title: subject, html: textToHtml(body) });
  if (!sent) return { ok: false, message: "Nothing was sent. Either there are no active subscribers, or the daily email limit was reached." };
  const inbox = await notifyTo();
  if (f.get("copy") === "on" && inbox) await sendMail({ to: inbox, subject: `[Copy] ${subject}`, html: shell("", textToHtml(body)) });
  await logActivity(g.me, "Emailed subscribers", `${sent} subscribers · ${subject}`);
  return done(`Sent to ${sent} subscribers.`);
}

// ---------- templates ----------
async function writeTemplates(supa: NonNullable<ReturnType<typeof db>>, list: Template[]) {
  return supa.from("site_settings").upsert({ key: "email_templates", value: JSON.stringify(list), updated_at: new Date().toISOString() });
}
export async function saveTemplate(_: Result | null, f: FormData): Promise<Result> {
  const g = await guard(); if ("ok" in g) return g;
  const id = s(f, "id") || `t${Date.now().toString(36)}`;
  const group = (["enquiry", "crew", "subscribers"].includes(s(f, "group")) ? s(f, "group") : "enquiry") as Template["group"];
  const t: Template = { id, group, name: s(f, "name", 80), subject: s(f, "subject", 200), body: s(f, "body", 20000) };
  if (!t.name || !t.subject || !t.body) return { ok: false, message: "Add a name, a subject and the message." };
  const list = await getTemplates(); const i = list.findIndex((x) => x.id === id);
  if (i >= 0) list[i] = t; else list.push(t);
  const { error } = await writeTemplates(g.supa, list);
  if (error) return { ok: false, message: "Could not save." };
  await logActivity(g.me, i >= 0 ? "Edited an email template" : "Added an email template", t.name);
  refresh(); redirect("/admin/templates");
}
export async function deleteTemplate(f: FormData) {
  const g = await guard(); if ("ok" in g) return;
  const list = await getTemplates(), t = list.find((x) => x.id === s(f, "id"));
  await writeTemplates(g.supa, list.filter((x) => x.id !== s(f, "id")));
  await logActivity(g.me, "Deleted an email template", t?.name ?? "");
  refresh(); redirect("/admin/templates");
}
export async function saveMailPrefs(_: Result | null, f: FormData): Promise<Result> {
  const g = await guard(); if ("ok" in g) return g;
  const now = new Date().toISOString();
  const { error } = await g.supa.from("site_settings").upsert([
    { key: "mail_alert", value: f.get("alert") === "on" ? "on" : "off", updated_at: now },
    { key: "mail_thanks", value: f.get("thanks") === "on" ? "on" : "off", updated_at: now },
  ]);
  if (error) return { ok: false, message: "Could not save." };
  await logActivity(g.me, "Changed automatic emails");
  return done();
}

// ---------- news ----------
export async function saveNews(_: Result | null, f: FormData): Promise<Result> {
  const g = await guard(); if ("ok" in g) return g;
  const id = s(f, "id"), title = s(f, "title", 200);
  if (!title) return { ok: false, message: "Add a title." };
  let cover: string | null = s(f, "cover_url") || null;
  try { cover = (await upload(g.supa, f.get("cover") as File | null, "news")) ?? cover; } catch (e) { return { ok: false, message: (e as Error).message }; }
  const days = s(f, "display_days");
  const row = {
    title, summary: s(f, "summary", 400) || null, body: s(f, "body", 20000), cover_url: f.get("remove_cover") ? null : cover,
    published: f.get("published") === "on", pinned: f.get("pinned") === "on",
    publish_at: s(f, "publish_at") ? new Date(s(f, "publish_at")).toISOString() : new Date().toISOString(),
    display_days: days && days !== "0" ? Math.max(1, parseInt(days, 10) || 1) : null,
    notify_subscribers: f.get("notify") === "on", updated_at: new Date().toISOString(),
  };
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) + (id ? "" : `-${Date.now().toString(36).slice(-4)}`);
  const res = id ? await g.supa.from("news").update(row).eq("id", id).select("*").single() : await g.supa.from("news").insert({ ...row, slug }).select("*").single();
  if (res.error) return { ok: false, message: "Could not save the post." };
  await logActivity(g.me, id ? "Edited news" : row.published ? "Published news" : "Saved a news draft", title);
  let extra = "";
  if (row.notify_subscribers && row.published && !res.data.notified_at && +new Date(row.publish_at) <= Date.now()) {
    const sent = await emailSubscribers(g.supa, res.data);
    if (sent) { await g.supa.from("news").update({ notified_at: new Date().toISOString() }).eq("id", res.data.id); await logActivity(g.me, "Emailed subscribers", `${sent} subscribers · ${title}`); extra = ` Emailed ${sent} subscribers.`; }
  }
  updateTag("news");
  refresh();
  return { ok: true, message: `Saved.${extra}` };
}

async function emailSubscribers(supa: NonNullable<ReturnType<typeof db>>, n: { title: string; summary?: string | null; cover_url?: string | null; html?: string }) {
  const key = process.env.RESEND_API_KEY; if (!key) return 0;
  const { data } = await supa.from("subscribers").select("email,unsubscribe_token").eq("status", "active");
  if (!data?.length) return 0;
  const host = (await headers()).get("host"); const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || `https://${host}`;
  const from = process.env.MAIL_FROM || "MAREX <onboarding@resend.dev>";
  const inbox = await notifyTo();
  let sent = 0;
  for (let i = 0; i < data.length; i += 100) {
    const batch = data.slice(i, i + 100).map((r) => ({
      from, to: [r.email], reply_to: inbox || undefined, subject: n.title,
      html: shell(n.html ? "" : n.title, `${n.html ?? `${n.cover_url ? `<img src="${esc(n.cover_url.startsWith("http") ? n.cover_url : base + n.cover_url)}" alt="" style="width:100%;border-radius:6px;margin-bottom:16px">` : ""}<p>${esc(n.summary ?? "")}</p><p><a href="${base}/news" style="color:#0b6474;font-weight:bold">Read on the MAREX website</a></p>`}<p style="font-size:12px;color:#475467">Don't want these? <a href="${base}/api/subscribe?unsubscribe=${r.unsubscribe_token}" style="color:#475467">Unsubscribe</a>.</p>`),
    }));
    const r = await fetch("https://api.resend.com/emails/batch", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify(batch) });
    if (r.ok) sent += batch.length; else console.error("resend batch", r.status, await r.text().catch(() => ""));
  }
  return sent;
}

export async function newsOp(f: FormData) {
  const g = await guard(); if ("ok" in g) return;
  const id = s(f, "id"), op = s(f, "op");
  if (op === "delete") { const { data } = await g.supa.from("news").delete().eq("id", id).select("title").single(); await logActivity(g.me, "Deleted news", data?.title ?? ""); }
  if (op === "toggle") {
    const { data } = await g.supa.from("news").select("title,published").eq("id", id).single();
    if (data) { await g.supa.from("news").update({ published: !data.published }).eq("id", id); await logActivity(g.me, data.published ? "Took news down" : "Put news live", data.title); }
  }
  updateTag("news"); refresh();
}
export async function deleteNews(f: FormData) {
  const g = await guard(); if ("ok" in g) return;
  const { data } = await g.supa.from("news").delete().eq("id", s(f, "id")).select("title").single();
  await logActivity(g.me, "Deleted news", data?.title ?? "");
  updateTag("news"); redirect("/admin/news");
}

// ---------- FAQs ----------
export async function saveFaq(_: Result | null, f: FormData): Promise<Result> {
  const g = await guard(); if ("ok" in g) return g;
  const id = s(f, "id"), question = s(f, "question", 300), answer = s(f, "answer", 3000);
  if (!question || !answer) return { ok: false, message: "Add a question and an answer." };
  const row = { grp: s(f, "grp", 80) || "Shipowners & operators", question, answer, published: f.get("published") === "on" };
  const res = id && !id.startsWith("d") ? await g.supa.from("faqs").update(row).eq("id", id) : await g.supa.from("faqs").insert({ ...row, sort: Number(s(f, "sort")) || 999 });
  if (res.error) return { ok: false, message: "Could not save." };
  await logActivity(g.me, id ? "Edited an FAQ" : "Added an FAQ", question);
  updateTag("faqs"); return done();
}
export async function faqOp(f: FormData) {
  const g = await guard(); if ("ok" in g) return;
  const op = s(f, "op"), id = s(f, "id");
  const { data: all } = await g.supa.from("faqs").select("id,sort,question,published").order("sort");
  const list = all ?? []; const i = list.findIndex((x) => x.id === id); if (i < 0) return;
  if (op === "delete") { await g.supa.from("faqs").delete().eq("id", id); await logActivity(g.me, "Deleted an FAQ", list[i].question); }
  if (op === "toggle") { await g.supa.from("faqs").update({ published: !list[i].published }).eq("id", id); await logActivity(g.me, list[i].published ? "Hid an FAQ" : "Showed an FAQ", list[i].question); }
  if (op === "up" || op === "down") {
    const j = op === "up" ? i - 1 : i + 1; if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    await Promise.all(list.map((x, k) => g.supa.from("faqs").update({ sort: k }).eq("id", x.id)));
  }
  updateTag("faqs"); refresh();
}
export async function importFaqs() {
  const g = await guard(); if ("ok" in g) return;
  const { faqs } = await import("@/config/site");
  await g.supa.from("faqs").insert(faqs.map((x, i) => ({ grp: x.group, question: x.q, answer: x.a, sort: i })));
  await logActivity(g.me, "Started editing FAQs", `${faqs.length} questions`); updateTag("faqs"); refresh();
}

// ---------- fleet ----------
export async function saveFleet(_: Result | null, f: FormData): Promise<Result> {
  const g = await guard(); if ("ok" in g) return g;
  const id = s(f, "id"), name = s(f, "name", 120);
  if (!name) return { ok: false, message: "Add a name." };
  let image: string | null = s(f, "image_url") || null;
  try { image = (await upload(g.supa, f.get("photo") as File | null, "fleet")) ?? image; } catch (e) { return { ok: false, message: (e as Error).message }; }
  const row = { name, type: s(f, "type", 60) || null, summary: s(f, "summary", 400) || null, uses: s(f, "uses").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 8), image_url: image, published: f.get("published") === "on" };
  const isNew = !id || !/^[0-9a-f-]{36}$/.test(id);
  const res = isNew ? await g.supa.from("fleet").insert({ ...row, sort: Number(s(f, "sort")) || 99 }) : await g.supa.from("fleet").update(row).eq("id", id);
  if (res.error) return { ok: false, message: "Could not save." };
  await logActivity(g.me, f.get("photo") && (f.get("photo") as File).size ? "Changed a fleet photo" : isNew ? "Added a vessel" : "Edited the fleet", name);
  updateTag("fleet"); return done();
}
export async function fleetOp(f: FormData) {
  const g = await guard(); if ("ok" in g) return;
  const op = s(f, "op"), id = s(f, "id");
  if (op === "import") {
    const { fleetDefaults } = await import("@/lib/server/admin-data");
    await g.supa.from("fleet").insert(fleetDefaults.map((r) => ({ name: r.name, type: r.type, summary: r.summary, uses: r.uses, image_url: r.image_url, sort: r.sort, published: r.published })));
    await logActivity(g.me, "Started editing the fleet");
  }
  if (op === "delete") { const { data } = await g.supa.from("fleet").delete().eq("id", id).select("name").single(); await logActivity(g.me, "Removed a vessel", data?.name ?? ""); }
  updateTag("fleet"); refresh();
}

// ---------- subscribers ----------
export async function subscriberOp(f: FormData) {
  const g = await guard(); if ("ok" in g) return;
  const id = s(f, "id"), op = s(f, "op");
  if (op === "delete") { const { data } = await g.supa.from("subscribers").delete().eq("id", id).select("email").single(); await logActivity(g.me, "Removed a subscriber", data?.email ?? ""); }
  else { const { data } = await g.supa.from("subscribers").update({ status: op === "resubscribe" ? "active" : "unsubscribed" }).eq("id", id).select("email").single(); await logActivity(g.me, op === "resubscribe" ? "Resubscribed" : "Unsubscribed", data?.email ?? ""); }
  refresh();
}

// ---------- settings ----------
export async function saveSettings(_: Result | null, f: FormData): Promise<Result> {
  const g = await guard(); if ("ok" in g) return g;
  const keys = ["phone", "whatsapp", "email", "notify_email", "instagram", "facebook", "linkedin", "address", "hours", "announcement", "announcement_link"];
  const rows = keys.map((key) => ({ key, value: key === "whatsapp" ? s(f, key).replace(/\D/g, "") : s(f, key, 500), updated_at: new Date().toISOString() }));
  const { error } = await g.supa.from("site_settings").upsert(rows);
  if (error) return { ok: false, message: "Could not save." };
  await logActivity(g.me, "Updated site settings");
  updateTag("settings"); return done("Saved. The website shows the new details now.");
}

// ---------- team (owners only) ----------
async function origin() { const h = await headers(); return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`; }

export async function inviteMember(_: Result | null, f: FormData): Promise<Result> {
  const g = await guard(true); if ("ok" in g) return g;
  const email = s(f, "email", 254).toLowerCase(), name = s(f, "name", 120), title = s(f, "title", 120);
  const role = s(f, "role") === "owner" ? "owner" : "editor";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name) return { ok: false, message: "Add a name and a valid email." };
  const redirectTo = `${await origin()}/admin/welcome`;
  let { data, error } = await g.supa.auth.admin.generateLink({ type: "invite", email, options: { redirectTo } });
  if (error && /already|registered|exists/i.test(error.message)) ({ data, error } = await g.supa.auth.admin.generateLink({ type: "magiclink", email, options: { redirectTo } }));
  if (error || !data?.user) return { ok: false, message: error?.message ?? "Could not create the account." };
  const { error: upErr } = await g.supa.from("admins").upsert({ user_id: data.user.id, role, name, title, email });
  if (upErr) return { ok: false, message: `Account created, but not added to the team: ${upErr.message}` };
  const link = data.properties.action_link;
  const mailed = await sendMail({ to: email, subject: "You've been added to the MAREX website admin", html: shell(`Welcome, ${name}`, `<p>${esc(g.me.name)} added you to the MAREX website admin as ${role === "owner" ? "an Owner" : "an Editor"}.</p><p><a href="${link}" style="display:inline-block;background:#062343;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold">Set your password</a></p><p style="font-size:12px;color:#475467">This link works once and expires in 24 hours.</p>`) });
  await logActivity(g.me, "Invited a teammate", `${name} · ${role === "owner" ? "Owner" : "Editor"}`);
  refresh();
  return { ok: true, message: mailed ? `Invite emailed to ${email}. You can also send them this link:` : `Account created. Send ${name} this one-time link (WhatsApp or email):`, link };
}
export async function memberOp(_: Result | null, f: FormData): Promise<Result> {
  const g = await guard(true); if ("ok" in g) return g;
  const id = s(f, "id"), op = s(f, "op");
  const { data: m } = await g.supa.from("admins").select("name,email,role").eq("user_id", id).single();
  if (!m) return { ok: false, message: "Not found." };
  const { count } = await g.supa.from("admins").select("user_id", { count: "exact", head: true }).eq("role", "owner");
  const lastOwner = m.role === "owner" && (count ?? 0) <= 1;
  if (op === "save") {
    const role = s(f, "role") === "owner" ? "owner" : "editor";
    if (lastOwner && role !== "owner") return { ok: false, message: "Keep at least one owner." };
    const { error: saveErr } = await g.supa.from("admins").update({ role, name: s(f, "name", 120) || m.name, title: s(f, "title", 120) }).eq("user_id", id);
    if (saveErr) return { ok: false, message: `Not saved: ${saveErr.message}` };
    await logActivity(g.me, "Updated a teammate", `${s(f, "name") || m.name} · ${role === "owner" ? "Owner" : "Editor"}`);
    return done();
  }
  if (op === "reset") {
    const { data, error } = await g.supa.auth.admin.generateLink({ type: "recovery", email: m.email, options: { redirectTo: `${await origin()}/admin/welcome` } });
    if (error) return { ok: false, message: error.message };
    await logActivity(g.me, "Made a password reset link", m.name ?? m.email);
    return { ok: true, message: `One-time password link for ${m.name}:`, link: data.properties.action_link };
  }
  if (op === "remove") {
    if (id === g.me.id) return { ok: false, message: "You can't remove yourself." };
    if (lastOwner) return { ok: false, message: "Keep at least one owner." };
    // Take them off the team list first: that alone blocks the admin on their next click.
    const { error: listErr } = await g.supa.from("admins").delete().eq("user_id", id);
    if (listErr) return { ok: false, message: `Not removed: ${listErr.message}` };
    // Then delete the login itself, which also ends every session they have open.
    const { error: authErr } = await g.supa.auth.admin.deleteUser(id);
    await logActivity(g.me, "Removed a teammate", m.name ?? m.email);
    if (authErr) { refresh(); return { ok: true, message: `Access removed: they can't use the admin any more. Their login couldn't be deleted (${authErr.message}); delete it in Supabase → Authentication → Users.` }; }
    return done("Removed. They're signed out and can no longer sign in.");
  }
  return { ok: false, message: "Unknown action." };
}

// ---------- session ----------
// Runs right after the password is accepted, and says exactly what is wrong if access fails.
export async function checkAccess(): Promise<{ ok: boolean; reason?: string }> {
  if (DEMO) return { ok: true };
  const supa = db();
  if (!supa) return { ok: false, reason: "The website can't reach the database. In Vercel, check that SUPABASE_SECRET_KEY and NEXT_PUBLIC_SUPABASE_URL are set, then redeploy." };
  const { data: { user }, error: authError } = await (await authClient()).auth.getUser();
  if (!user) return { ok: false, reason: `Your password was accepted, but the sign-in didn't reach the server${authError ? ` (${authError.message})` : ""}. Refresh the page and try again.` };
  const { data, error } = await supa.from("admins").select("role,name").eq("user_id", user.id).maybeSingle();
  if (error) return { ok: false, reason: `Database error: ${error.message}` };
  if (!data) return { ok: false, reason: `${user.email} isn't on the team list yet. Run the owner SQL again, then sign in.` };
  try { const me = await requireAdmin(); await logActivity(me, "Signed in"); } catch {}
  return { ok: true };
}
export async function signOut() {
  if (!DEMO) { try { const me = await requireAdmin(); await logActivity(me, "Signed out"); } catch {} await (await authClient()).auth.signOut(); }
  redirect("/admin/login");
}
