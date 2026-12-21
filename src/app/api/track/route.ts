import { createHash } from "node:crypto";
import { db } from "@/lib/server/supabase";

// Anonymous visit counter for the admin overview. The visitor id is a one-way hash of
// IP + browser + today's date, so the same person counts once a day and can't be traced.
const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse/i;

export async function POST(req: Request) {
  const supa = db();
  const ua = req.headers.get("user-agent") ?? "";
  if (!supa || BOTS.test(ua)) return new Response(null, { status: 204 });
  let body: { path?: string; ref?: string } = {};
  try { body = JSON.parse(await req.text()); } catch { return new Response(null, { status: 204 }); }
  const path = String(body.path ?? "").slice(0, 200);
  if (!path.startsWith("/") || path.startsWith("/admin")) return new Response(null, { status: 204 });
  let referrer = "";
  try { referrer = body.ref ? new URL(body.ref).hostname.replace(/^www\./, "") : ""; } catch {}
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  const day = new Date().toISOString().slice(0, 10);
  const visitor = createHash("sha256").update(`${ip}|${ua}|${day}|${process.env.SUPABASE_SECRET_KEY ?? ""}`).digest("hex").slice(0, 16);
  const device = /ipad|tablet/i.test(ua) ? "tablet" : /mobi|android|iphone/i.test(ua) ? "mobile" : "desktop";
  await supa.from("page_views").insert({ path, referrer: referrer || null, country: req.headers.get("x-vercel-ip-country"), device, visitor });
  return new Response(null, { status: 204 });
}
