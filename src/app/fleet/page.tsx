import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Vessel } from "@/components/Vessel";
import { resources } from "@/config/site";

export const metadata: Metadata = { title: "Fleet" };

export default function Fleet() {
  return (
    <>
      <PageHero eyebrow="Fleet · Marine resources" title="On the water" intro="Vessels owned, managed or available through MAREX. Full particulars are shared on request." />
      <section className="bg-paper py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1400px] gap-4 px-6 sm:grid-cols-2 lg:px-10">
          {resources.map((r, i) => (
            <Reveal key={r.code} delay={(i % 2) * 0.08}>
              <article className="group flex h-full flex-col justify-between gap-10 rounded-[4px] bg-white p-8 lg:p-10">
                <div className="flex justify-between"><span className="label text-ink/40">{r.code}</span><span className="label text-teal-500">Particulars on request</span></div>
                <Vessel kind={r.icon} className="w-full text-navy-900 transition-transform duration-700 group-hover:translate-x-4" />
                <div className="flex items-end justify-between gap-4">
                  <h2 className="display text-2xl">{r.type}</h2>
                  <Link href="/quote?service=logistics" className="label shrink-0 text-navy-800 hover:text-gold-500">Enquire →</Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
