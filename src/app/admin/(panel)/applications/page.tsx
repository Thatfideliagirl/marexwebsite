import type { Metadata } from "next";
import { requireAdmin, logActivity } from "@/lib/server/session";
import { getEnquiries, getEnquiry, getTemplates } from "@/lib/server/admin-data";
import { PageHead } from "../../_ui/ui";
import { Inbox } from "../../_ui/Inbox";

export const metadata: Metadata = { title: "Crew applications" };

export default async function Applications({ searchParams }: PageProps<"/admin/applications">) {
  const me = await requireAdmin();
  const sp = await searchParams;
  const [items, open, templates] = await Promise.all([getEnquiries("crew"), typeof sp.id === "string" ? getEnquiry(sp.id) : null, getTemplates()]);
  if (open && sp.doc === undefined) await logActivity(me, "Opened a crew application", `${open.name} · ${open.ref}`);
  return (
    <>
      <PageHead kicker="Recruitment" title="Crew applications" sub="CVs and certificates stay private. Only signed-in team members can open them." />
      <Inbox base="/admin/applications" items={items} open={open?.kind === "crew" ? open : null} statuses={["new", "shortlisted", "contacted", "not_suitable"]} sp={sp} templates={templates} sender={me.name} crew doc={Number(sp.doc) || 0} />
    </>
  );
}
