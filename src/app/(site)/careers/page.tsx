import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { SimpleForm } from "@/components/SimpleForm";

export const metadata: Metadata = { title: "Crew application" };

export default function Careers() {
  return (
    <>
      <PageHero title="Careers at sea" intro="Officers, ratings and offshore personnel. Your CV and certificates are stored privately and seen only by our recruitment team." />
      <section className="bg-mist py-20 lg:py-28">
        <div className="mx-auto max-w-3xl px-6"><div className="rounded-[4px] bg-paper p-6 sm:p-10"><SimpleForm kind="crew" /></div></div>
      </section>
    </>
  );
}
