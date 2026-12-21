import { readFile } from "node:fs/promises";
import path from "node:path";
import { db } from "@/lib/server/supabase";
import { currentAdmin, logActivity, DEMO } from "@/lib/server/session";

// Opens a private CV or certificate for a signed-in team member via a 2-minute link.
export async function GET(req: Request) {
  const me = await currentAdmin();
  if (!me) return new Response("Sign in first.", { status: 401 });
  const url = new URL(req.url), p = url.searchParams.get("path") ?? "", dl = url.searchParams.has("dl");
  if (!p || p.includes("..")) return new Response("Bad path", { status: 400 });
  const name = p.split("/").pop()!.replace(/^\d+-/, "");
  if (DEMO) {
    const file = path.join(process.cwd(), "scripts", "demo-files", name);
    const body = await readFile(file).catch(() => null);
    if (!body) return new Response("Missing demo file", { status: 404 });
    return new Response(body, { headers: { "content-type": name.endsWith(".pdf") ? "application/pdf" : "image/png", "content-disposition": `${dl ? "attachment" : "inline"}; filename="${name}"` } });
  }
  const { data, error } = (await db()?.storage.from("applications").createSignedUrl(p, 120, dl ? { download: name } : undefined)) ?? {};
  if (error || !data) return new Response("Not found", { status: 404 });
  await logActivity(me, dl ? "Downloaded a document" : "Opened a document", name);
  return Response.redirect(data.signedUrl, 302);
}
