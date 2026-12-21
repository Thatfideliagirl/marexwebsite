import { NextResponse } from "next/server";
import { db } from "@/lib/server/supabase";
import { sendMail, shell } from "@/lib/server/mail";

// Newsletter signup: stores the address and sends a welcome email.
export async function POST(req: Request) {
  const { email: raw, company_website } = await req.json().catch(() => ({}));
  if (company_website) return NextResponse.json({ ok: true });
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
