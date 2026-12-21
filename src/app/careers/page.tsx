import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { SimpleForm } from "@/components/SimpleForm";

export const metadata: Metadata = { title: "Sign On · Crew application" };

export default function Careers() {
  return (
    <>
      <PageHero eyebrow="Sign On · Crew application" title="Join the crew" intro="Officers, ratings and offshore personnel. Your CV and certificates are stored privately and seen only by our recruitment team." />
      <section className="bg-paper py-20 lg:py-28">
        <div className="mx-auto max-w-3xl px-6"><div className="rounded-[4px] bg-white p-6 sm:p-10"><SimpleForm kind="crew" /></div></div>
      </section>
    </>
  );
}
