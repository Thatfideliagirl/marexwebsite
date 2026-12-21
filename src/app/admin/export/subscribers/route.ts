import { currentAdmin, logActivity } from "@/lib/server/session";
import { getSubscribers } from "@/lib/server/admin-data";

// Downloads every subscriber as a spreadsheet-friendly CSV.
export async function GET() {
  const me = await currentAdmin();
  if (!me) return new Response("Sign in first.", { status: 401 });
  const rows = await getSubscribers();
  const csv = ["Email,Status,Joined", ...rows.map((r) => `"${r.email.replace(/"/g, '""')}",${r.status},${r.created_at.slice(0, 10)}`)].join("\r\n");
  await logActivity(me, "Downloaded the subscriber list", `${rows.length} rows`);
  return new Response("\ufeff" + csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="marex-subscribers-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
