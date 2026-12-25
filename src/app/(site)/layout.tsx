import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsApp } from "@/components/WhatsApp";
import { PageTracker } from "@/components/PageTracker";
import { NewsPop } from "@/components/NewsPop";
import { getContact, getPublicNews } from "@/lib/content";

// The public website: header, footer, WhatsApp menu and the anonymous visit counter.
// Contact details and the announcement bar come from Site settings in the admin.
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [contact, news] = await Promise.all([getContact(), getPublicNews()]);
  // Pop-up candidate: the newest pinned notice, else the newest post (NewsPop skips it if over 14 days old).
  const pop = news.find((n) => n.pinned) ?? news[0] ?? null;
  return (
    <>
      <Header contact={contact} />
      <main className="flex-1">{children}</main>
      <Footer contact={contact} />
      <WhatsApp contact={contact} />
      <NewsPop post={pop && { id: pop.id, title: pop.title, summary: pop.summary, cover_url: pop.cover_url, pinned: pop.pinned, publish_at: pop.publish_at }} />
      <PageTracker />
    </>
  );
}
