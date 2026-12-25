import { NextResponse } from "next/server";
import { db } from "@/lib/server/supabase";
import { sendMail, shell } from "@/lib/server/mail";
import { screen } from "@/lib/server/shield";

// Newsletter signup: stores the address and sends a welcome email.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const raw = body?.email;
  const verdict = await screen(req, body ?? {}, { scope: "subscribe" });
  if (verdict && "drop" in verdict) return NextResponse.json({ ok: true });
  if (verdict) return NextResponse.json({ error: verdict.limit }, { status: 429 });
  const email = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });

  const supa = db();
  if (supa) {
    const { data: existing } = await supa.from("subscribers").select("status").eq("email", email).maybeSingle();
    if (existing?.status === "active") return NextResponse.json({ ok: true });
    const { error } = existing
      ? await supa.from("subscribers").update({ status: "active" }).eq("email", email)
      : await supa.from("subscribers").insert({ email });
    if (error) { console.error("subscribe", error); return NextResponse.json({ error: "We couldn't save that. Please try again." }, { status: 500 }); }
  }
  await sendMail({ to: email, subject: "You're on the MAREX list", html: shell("You're on the list.",
    "<p>We'll email port notices and company news from MAREX in Port Harcourt. Not often, and only when it's useful.</p>") });
  return NextResponse.json({ ok: true });
}

// One-click unsubscribe from the link at the bottom of news emails.
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("unsubscribe") ?? "";
  if (/^[0-9a-f-]{36}$/i.test(token)) await db()?.from("subscribers").update({ status: "unsubscribed" }).eq("unsubscribe_token", token);
  return new Response(`<!doctype html><meta name="viewport" content="width=device-width"><title>Unsubscribed</title><body style="font-family:system-ui;background:#062343;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0"><div style="text-align:center;padding:24px"><h1 style="font-size:24px">You're unsubscribed.</h1><p style="opacity:.75">You won't get MAREX news emails any more.</p><p><a href="/" style="color:#e0b85c">Back to the website</a></p></div>`, { headers: { "content-type": "text/html; charset=utf-8" } });
}
