import type { Metadata } from "next";
import Link from "@/components/Link";
import { PageHero } from "@/components/PageHero";
import { Vessel } from "@/components/Vessel";
import { resources } from "@/config/site";

export const metadata: Metadata = { title: "Fleet", description: "Vessels owned, managed or available through MAREX." };

export default function Fleet() {
  return (
    <>
      <PageHero title="Fleet &amp; marine resources" intro="Vessels owned, managed or available through MAREX. Full particulars are shared on request." />
      <section className="bg-mist py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1400px] gap-4 px-6 sm:grid-cols-2 lg:px-10">
          {resources.map((r) => (
            <article key={r.code} className="group flex h-full flex-col justify-between gap-10 rounded-lg bg-paper p-8 lg:p-10">
              <span className="data text-slate">{r.code}</span>
              <Vessel kind={r.icon} className="w-full text-navy-900 transition-transform duration-300 group-hover:translate-x-3" />
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div><h2 className="display text-2xl">{r.type}</h2><p className="mt-2 text-sm text-slate">Particulars on request</p></div>
                <Link href="/quote?service=logistics" className="inline-flex min-h-11 items-center font-semibold text-navy-700 underline-offset-4 hover:underline">Ask about this vessel →</Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
