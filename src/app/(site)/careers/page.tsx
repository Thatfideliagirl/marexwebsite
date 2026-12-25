import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { SimpleForm } from "@/components/SimpleForm";
import { Icon } from "@/components/Icons";
import { getContact } from "@/lib/content";

export const metadata: Metadata = { title: "Careers at sea", description: "Apply to MAREX as an officer, rating or offshore worker. Upload your CV and certificates; they are stored privately." };

const STEPS = [
  ["Apply once", "Your details, rank, experience, CV and certificates in one form."],
  ["We verify", "Our recruitment team checks your documents and certificates."],
  ["We call when a role fits", "When a vessel needs your rank, we contact you directly."],
];
const RANKS = ["Masters & chief officers", "Engineers", "Deck & engine ratings", "Cooks & stewards", "Offshore personnel", "Onshore marine staff"];

export default async function Careers() {
  const site = await getContact();
  return (
    <>
      <PageHero title="Careers at sea" kicker="Crew application" img="/story/crew.webp" pos="center 40%" crumbs={[{ label: "Careers" }]}
        intro="Officers, ratings and offshore personnel. Apply once; we contact you when a vessel needs your rank." />
      <section className="bg-mist py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-5 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16 lg:px-10">
          <aside className="space-y-10 lg:sticky lg:top-28 lg:self-start">
            <div>
              <p className="kicker">How it works</p>
              <ol className="mt-6 space-y-6">
                {STEPS.map(([t, d], n) => (
                  <li key={t} className="flex gap-4">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-900 font-display text-sm font-semibold text-gold-400">{n + 1}</span>
                    <span><span className="block font-display text-lg font-semibold">{t}</span><span className="text-slate">{d}</span></span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <p className="kicker">Ranks we place</p>
              <ul className="mt-5 flex flex-wrap gap-2">{RANKS.map((r) => <li key={r} className="rounded-full bg-paper px-4 py-2 text-sm ring-1 ring-ink/10">{r}</li>)}</ul>
            </div>
            <div className="flex gap-4 rounded-2xl bg-paper p-6 ring-1 ring-ink/8">
              <Icon name="shield" className="mt-0.5 h-6 w-6 shrink-0 text-teal-600" />
              <p className="text-sm text-slate"><span className="font-semibold text-ink">Your documents stay private.</span> CVs and certificates are stored securely and seen only by our recruitment team. MAREX never charges seafarers to apply.</p>
            </div>
            {site.whatsapp && <p className="text-sm text-slate">Questions? <a href={site.whatsapp} target="_blank" rel="noopener" className="font-semibold text-ink underline underline-offset-4">Message us on WhatsApp</a>.</p>}
          </aside>
          <div className="rounded-3xl bg-paper p-6 shadow-sm ring-1 ring-ink/8 sm:p-10">
            <h2 className="display text-[clamp(1.6rem,3vw,2.2rem)]">Apply as crew</h2>
            <p className="mt-2 mb-8 text-slate">Takes about three minutes. Have your CV ready.</p>
            <SimpleForm kind="crew" />
          </div>
        </div>
      </section>
    </>
  );
}
