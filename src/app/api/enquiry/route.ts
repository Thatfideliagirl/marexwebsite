import { NextResponse } from "next/server";

// Receives quote / contact / crew enquiries.
// TODO(backend): insert into Supabase `enquiries`, email the company inbox and an acknowledgement via Resend,
// verify Turnstile token. Until keys are set, it validates and returns a reference only.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Bad request" }, { status: 400 });
  if (body.company_website) return NextResponse.json({ ok: true, ref: "MRX-0000" }); // honeypot: silently drop bots
  const email = String(body.email ?? "");
  if (!body.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Name and a valid email are required." }, { status: 400 });
  const prefix = body.kind === "quote" ? "Q" : body.kind === "crew" ? "C" : "E";
  const ref = `MRX-${prefix}-${Date.now().toString(36).slice(-5).toUpperCase()}`;
  return NextResponse.json({ ok: true, ref });
}
