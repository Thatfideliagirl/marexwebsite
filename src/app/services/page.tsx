import Link from "next/link";
import type { Metadata } from "next";
import { lines } from "@/config/site";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Vessel } from "@/components/Vessel";

export const metadata: Metadata = { title: "Services" };
const V = { agency: "osv", manning: "crew", logistics: "barge" } as const;

export default function Services() {
  return (
    <>
      <PageHero eyebrow="Services" title="Three lines of work" intro="Agency, crew and logistics. Pick a line to see the full scope, or go straight to a quote." />
      <section className="bg-white">
        {lines.map((l) => (
          <Reveal key={l.slug}>
            <Link href={`/services/${l.slug}`} className="group block border-b border-ink/10 transition-colors duration-500 hover:bg-navy-950">
              <div className="mx-auto grid max-w-[1400px] items-center gap-6 px-6 py-12 lg:grid-cols-[6rem_1fr_1fr_14rem] lg:px-10 lg:py-16">
                <span className="label text-ink/40 group-hover:text-gold-400">{l.n}</span>
                <h2 className="display text-[clamp(2.4rem,5vw,4.6rem)] transition-colors group-hover:text-white">{l.title}</h2>
                <p className="max-w-md text-ink/60 transition-colors group-hover:text-white/65">{l.line}</p>
                <Vessel kind={V[l.slug]} className="hidden w-full text-navy-900/80 transition-all duration-700 group-hover:translate-x-4 group-hover:text-gold-400 lg:block" />
              </div>
            </Link>
          </Reveal>
        ))}
      </section>
    </>
  );
}
