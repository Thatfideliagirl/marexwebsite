import type { SupabaseClient } from "@supabase/supabase-js";

// Spam protection for the public forms. No keys or puzzles: real visitors never notice it.
//  1. Honeypot: a hidden "company_website" field people can't see; bots fill it in.
//  2. Speed check: the browser sends how long the page was open. Missing (a script posting
//     straight to the API) or under 2 seconds (a bot) is dropped.
//  3. Junk check: link-stuffed messages or a web address as a name are dropped.
//  4. Rate limit: too many sends from one connection, or one email, in a short time are refused.
// Dropped sends get a normal-looking "ok" so bots learn nothing; nothing is saved or emailed.

const hits = new Map<string, number[]>();
function tooMany(key: string, max: number, windowMs: number) {
  const now = Date.now(), list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now); hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}
export function ipOf(req: Request) {
  return (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

export type Verdict = { drop: true } | { limit: string } | null;

export async function screen(req: Request, body: Record<string, unknown>, opts: { scope: "enquiry" | "subscribe"; supa?: SupabaseClient | null; email?: string }): Promise<Verdict> {
  if (body.company_website) return { drop: true };
  const t = Number(body._t);
  if (!Number.isFinite(t) || t < (opts.scope === "subscribe" ? 1200 : 2000)) return { drop: true };

  const text = [body.name, body.message, body.company].map((v) => String(v ?? "")).join(" ");
  if ((text.match(/https?:\/\/|www\./gi) ?? []).length > 2) return { drop: true };
  if (/https?:\/\/|www\./i.test(String(body.name ?? ""))) return { drop: true };

  const busy = "Too many messages from this connection. Please wait a few minutes, or reach us on WhatsApp.";
  if (tooMany(`${opts.scope}:${ipOf(req)}`, opts.scope === "subscribe" ? 4 : 6, 10 * 60_000)) return { limit: busy };

  if (opts.scope === "enquiry" && opts.supa && opts.email) {
    const since = new Date(Date.now() - 60 * 60_000).toISOString();
    const { count } = await opts.supa.from("enquiries").select("id", { count: "exact", head: true }).eq("email", opts.email).gte("created_at", since);
    if ((count ?? 0) >= 5) return { limit: "You've sent several messages in the last hour. We have them all and will reply soon." };
  }
  return null;
}
