import type { Metadata } from "next";
import Link from "@/components/Link";
import { PageHero } from "@/components/PageHero";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Privacy", description: "How MAREX collects, stores and uses your information." };

const SECTIONS: [string, string[]][] = [
  ["What we collect", ["Only what is needed to answer your enquiry or assess your application: your name, contact details and the information you choose to send.", "When you browse the site we count page visits anonymously (no cookies, no names) so we know which pages are useful."]],
  ["Crew applications", ["CVs and certificates are stored privately and opened only by authorised recruitment staff. They are never published or sold.", "We keep an application while it may be useful for a role, and delete it on request."]],
  ["Newsletter", ["If you subscribe, we use your email only to send MAREX news and port notices. Every email has a one-click unsubscribe link."]],
  ["Your rights", ["You can ask to see, correct or delete the information we hold about you at any time through the contact page. We follow the Nigeria Data Protection Act 2023."]],
];

export default function Privacy() {
  return (
    <>
      <PageHero title="Your data" kicker="Privacy notice" short crumbs={[{ label: "Privacy" }]} intro={`How ${site.legalName} handles the information you send us.`} />
      <section className="bg-paper py-20 lg:py-28">
        <div className="mx-auto max-w-3xl px-5">
          <p className="rounded-2xl bg-mist px-5 py-4 text-sm text-slate">This notice is a draft awaiting MAREX&apos;s legal review.</p>
          {SECTIONS.map(([h, ps]) => (
            <div key={h} className="mt-12">
              <h2 className="display text-2xl">{h}</h2>
              {ps.map((p) => <p key={p} className="mt-4 leading-relaxed text-slate">{p}</p>)}
            </div>
          ))}
          <p className="mt-12 text-slate">Questions about your data? <Link href="/contact" className="font-semibold text-ink underline underline-offset-4">Contact us</Link>.</p>
        </div>
      </section>
    </>
  );
}
