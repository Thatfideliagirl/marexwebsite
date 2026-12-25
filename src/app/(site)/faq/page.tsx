import type { Metadata } from "next";
import Link from "@/components/Link";
import { PageHero } from "@/components/PageHero";
import { Faq } from "@/components/Faq";
import { Icon } from "@/components/Icons";
import { getContact, getPublicFaqs } from "@/lib/content";

export const metadata: Metadata = { title: "FAQs", description: "Answers for shipowners, seafarers and partners working with MAREX in Port Harcourt." };

export default async function FaqPage() {
  const [faqs, site] = await Promise.all([getPublicFaqs(), getContact()]);
  return (
    <>
      <PageHero title="Before you set sail" kicker="Questions" short intro="Shipowner, seafarer or partner: the common questions, answered." crumbs={[{ label: "FAQs" }]} />
      <section className="bg-paper py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1400px] gap-14 px-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.6fr)] lg:px-10">
          <Faq items={faqs} />
          <aside className="h-fit rounded-3xl bg-navy-950 p-8 text-white lg:sticky lg:top-28">
            <Icon name="chat" className="h-8 w-8 text-gold-400" />
            <p className="display mt-6 text-2xl">Still have a question?</p>
            <p className="mt-3 text-white/70">Ask us directly. We usually reply the same working day.</p>
            <div className="mt-6 flex flex-col gap-3">
              {site.whatsapp && <a href={site.whatsapp} target="_blank" rel="noopener" className="btn btn-gold">WhatsApp us</a>}
              <Link href="/contact" className="btn btn-ghost">Contact page</Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
