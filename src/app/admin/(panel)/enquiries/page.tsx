import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/session";
import { getEnquiries, getEnquiry, getTemplates } from "@/lib/server/admin-data";
import { PageHead } from "../../_ui/ui";
import { Inbox } from "../../_ui/Inbox";

export const metadata: Metadata = { title: "Enquiries" };

export default async function Enquiries({ searchParams }: PageProps<"/admin/enquiries">) {
  const me = await requireAdmin();
  const sp = await searchParams;
  const [items, open, templates] = await Promise.all([getEnquiries("other"), typeof sp.id === "string" ? getEnquiry(sp.id) : null, getTemplates()]);
  return (
    <>
      <PageHead kicker="Inbox" title="Enquiries" sub="Quote requests and messages from the website. Reply straight from here; the status keeps the team in step." />
      <Inbox base="/admin/enquiries" items={items} open={open && open.kind !== "crew" ? open : null} statuses={["new", "in_progress", "answered", "closed", "spam"]} sp={sp} templates={templates} sender={me.name} />
    </>
  );
}
