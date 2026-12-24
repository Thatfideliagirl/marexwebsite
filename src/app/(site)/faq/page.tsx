import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Faq } from "@/components/Faq";
import { getPublicFaqs } from "@/lib/content";

export const metadata: Metadata = { title: "FAQs", description: "Answers for shipowners, seafarers and partners working with MAREX in Port Harcourt." };

export default async function FaqPage() {
  const faqs = await getPublicFaqs();
  return (
    <>
      <PageHero title="Before you set sail" />
      <section className="bg-paper py-20 lg:py-28"><div className="mx-auto max-w-4xl px-6"><Faq items={faqs} /></div></section>
    </>
  );
}
