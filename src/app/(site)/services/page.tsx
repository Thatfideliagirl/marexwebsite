import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/Link";
import { lines } from "@/config/site";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { CtaBand } from "@/components/CtaBand";
import { Icon } from "@/components/Icons";
import { getContact } from "@/lib/content";

export const metadata: Metadata = { title: "Services", description: "Shipping agency, manning and marine logistics from Port Harcourt: one desk for the whole port call." };

export default async function Services() {
  const site = await getContact();
  return (
    <>
      <PageHero title="Agency, crew and logistics. One desk." kicker="Our services" img="/media/hero-day.jpg" pos="center 60%" crumbs={[{ label: "Services" }]}
        intro="Everything a vessel needs at Port Harcourt and offshore, from one team. Open a service for the full scope, or go straight to a quote." />
      <section className="bg-mist py-20 lg:py-28">
        <div className="mx-auto max-w-[1400px] space-y-8 px-5 lg:space-y-12 lg:px-10">
          {lines.map((l, i) => (
            <Reveal key={l.slug} className="overflow-hidden rounded-3xl bg-paper shadow-sm ring-1 ring-ink/8">
              <article className={`group grid lg:grid-cols-2 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
                <Link href={`/services/${l.slug}`} className="relative block aspect-[4/3] overflow-hidden lg:aspect-auto lg:min-h-[480px]" aria-label={l.title}>
                  <Image src={`/photos/service-${l.slug}.jpg`} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                  <span className="absolute left-5 top-5 rounded-full bg-navy-950/70 px-4 py-2 font-display text-sm font-semibold text-white backdrop-blur">{l.n}</span>
                </Link>
                <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
                  <p className="kicker">{l.kicker}</p>
                  <h2 className="display mt-4 text-[clamp(1.9rem,3.6vw,3rem)]">{l.title}</h2>
                  <p className="mt-4 max-w-md text-lg text-slate">{l.line}</p>
                  <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                    {l.items.slice(0, 6).map((it) => <li key={it} className="flex gap-2.5"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-teal-500" />{it}</li>)}
                  </ul>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href={`/services/${l.slug}`} className="btn btn-dark">Full scope</Link>
                    <Link href={`/quote?service=${l.slug}`} className="btn btn-gold">Get a quote</Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
      <CtaBand whatsapp={site.whatsapp} />
    </>
  );
}
