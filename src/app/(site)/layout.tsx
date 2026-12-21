import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsApp } from "@/components/WhatsApp";
import { PageTracker } from "@/components/PageTracker";
import { getContact } from "@/lib/content";

// The public website: header, footer, WhatsApp menu and the anonymous visit counter.
// Contact details and the announcement bar come from Site settings in the admin.
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const contact = await getContact();
  return (
    <>
      <Header contact={contact} />
      <main className="flex-1">{children}</main>
      <Footer contact={contact} />
      <WhatsApp contact={contact} />
      <PageTracker />
    </>
  );
}
