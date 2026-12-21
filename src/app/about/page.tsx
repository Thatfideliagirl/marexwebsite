import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "The Bridge" };

export default function About() {
  return (
    <>
      <PageHero eyebrow="The Bridge · About us" title="Who's on watch" intro={`${site.legalName}, trading as MAREX. Ship agency, crew and marine logistics from Port Harcourt.`} />
      <section className="bg-white py-24 lg:py-36">
        <div className="mx-auto grid max-w-[1400px] gap-14 px-6 lg:grid-cols-[0.7fr_1.3fr] lg:px-10">
          <Reveal><p className="label text-teal-500">Why MAREX</p></Reveal>
          <Reveal delay={0.1}>
            <p className="display-soft text-[clamp(1.7rem,3.4vw,3rem)]">Owners and operators were juggling an agent, a manning office and a supplier for one port call. <span className="text-ink/35">We put all three behind one desk.</span></p>
          </Reveal>
        </div>
        <div className="mx-auto mt-20 grid max-w-[1400px] gap-px bg-ink/10 px-6 sm:grid-cols-3 lg:px-10">
          {[["Mission", "Mission statement to be supplied by MAREX."], ["Vision", "Vision statement to be supplied by MAREX."], ["Standards", "Registrations, licences and HSE policy are published here once verified."]].map(([t, d]) => (
            <div key={t} className="bg-white p-8 first:pl-0"><p className="display text-2xl">{t}</p><p className="mt-4 text-sm leading-relaxed text-ink/55">{d}</p></div>
          ))}
        </div>
      </section>
      <section className="bg-navy-950 py-24 text-white lg:py-32">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-end justify-between gap-10 px-6 lg:px-10">
          <div>
            <p className="label text-gold-400">Base</p>
            <p className="display mt-5 text-[clamp(2.2rem,6vw,5.6rem)]">{site.coords.lat}<br />{site.coords.lon}</p>
            <p className="mt-6 max-w-sm text-white/60">{site.address}</p>
          </div>
          <Link href="/contact" className="label rounded-full border border-white/25 px-7 py-4 transition hover:bg-white/10">Hail us →</Link>
        </div>
      </section>
    </>
  );
}
