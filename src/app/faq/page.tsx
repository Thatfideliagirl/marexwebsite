import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Faq } from "@/components/Faq";

export const metadata: Metadata = { title: "Before You Ask" };

export default function FaqPage() {
  return (
    <>
      <PageHero eyebrow="Before You Ask · FAQ" title="Straight answers" />
      <section className="bg-white py-20 lg:py-28"><div className="mx-auto max-w-4xl px-6"><Faq /></div></section>
    </>
  );
}
