import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/Link";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { getPublicFleet } from "@/lib/content";

export const metadata: Metadata = { title: "Fleet & marine resources", description: "Offshore supply vessels, crew boats and harbour tugs arranged by MAREX in Port Harcourt for charter, crew transfer and project support." };

export default async function Fleet() {
  const fleet = await getPublicFleet();
  return (
    <>
      <PageHero title="Fleet & marine resources" kicker="Vessels" img="/photos/fleet-osv.jpg" pos="center 55%" crumbs={[{ label: "Fleet" }]} intro="Vessels we can arrange for charter, crew transfer and project support. Tell us the job and we'll match the vessel; full particulars on request." />
      <section className="bg-mist py-20 lg:py-28">
        <div className="mx-auto max-w-[1400px] space-y-8 px-5 lg:space-y-12 lg:px-10">
          {fleet.map((v, i) => (
            <Reveal key={v.id} className="overflow-hidden rounded-3xl bg-paper shadow-sm ring-1 ring-ink/8">
              <article className={`group grid lg:grid-cols-2 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
                <div className="relative aspect-[4/3] overflow-hidden lg:aspect-auto lg:min-h-[440px]">
                  <Image src={v.img} alt={v.name} fill sizes="(min-width:1024px) 50vw, 100vw" placeholder={typeof v.img === "string" ? "empty" : "blur"} className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                </div>
                <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
                  <p className="kicker">{v.type}</p>
                  <h2 className="display mt-4 text-[clamp(1.8rem,3.4vw,2.8rem)]">{v.name}</h2>
                  <p className="mt-4 max-w-md text-lg text-slate">{v.summary}</p>
                  <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                    {v.uses.map((u) => <li key={u} className="flex gap-2.5"><svg viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0 text-teal-500" aria-hidden><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>{u}</li>)}
                  </ul>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href="/quote?service=logistics" className="btn btn-gold">Ask about availability</Link>
                    <Link href="/contact" className="btn btn-dark">Talk to us</Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
