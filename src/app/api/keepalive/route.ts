import { connection } from "next/server";
import { db } from "@/lib/server/supabase";

// Daily check-in, run by Vercel Cron (see vercel.json). Supabase's free plan pauses a project
// after about a week with no database activity; one tiny read a day keeps it awake even when
// nobody visits the site. It reads one row and returns nothing private.
export async function GET(req: Request) {
  await connection(); // run on every call, never served from a build-time copy
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  const supa = db();
  if (!supa) return Response.json({ ok: false, reason: "database not configured" });
  const { error } = await supa.from("site_settings").select("key").limit(1);
  return Response.json({ ok: !error, at: new Date().toISOString() });
}
