import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <>
      <PageHero title="Your data" />
      <section className="bg-paper py-20"><div className="mx-auto max-w-3xl space-y-5 px-6 leading-relaxed text-slate">
        <p className="font-semibold text-navy-700">Draft, pending legal review by MAREX.</p>
        <p>We collect only what is needed to answer your enquiry or assess your application: your name, contact details and the information you choose to send.</p>
        <p>Crew applications, CVs and certificates are stored privately and accessed only by authorised recruitment staff. They are never published.</p>
        <p>You can ask us to see, correct or delete your data at any time through the contact page.</p>
      </div></section>
    </>
  );
}
