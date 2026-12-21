import { NextResponse } from "next/server";

// Newsletter signup. Stores to Supabase and sends a welcome email via Resend once keys are set.
export async function POST(req: Request) {
  const { email } = await req.json().catch(() => ({}));
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  // TODO(backend): insert into subscribers + Resend welcome email
  return NextResponse.json({ ok: true });
}
