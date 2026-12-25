import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Link from "@/components/Link";
import { lines } from "@/config/site";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { CtaBand } from "@/components/CtaBand";
import { Icon } from "@/components/Icons";
import { getContact } from "@/lib/content";

export function generateStaticParams() { return lines.map((l) => ({ slug: l.slug })); }
export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params; const l = lines.find((x) => x.slug === slug); return { title: l?.title ?? "Services", description: l?.line };
}

// How each service runs, in three plain steps.
const FLOW: Record<string, [string, string][]> = {
  agency: [["Tell us the call", "Vessel, port, ETA and what she needs while she's in."], ["We prepare the papers", "Arrival documents, clearance and berth arranged with the port and the authorities."], ["We stay with her", "Alongside, crew changes, husbandry and departure, with one person keeping you updated."]],
  manning: [["Tell us the roles", "Ranks, vessel type, joining date and contract length."], ["We shortlist and verify", "Candidates screened and every certificate checked before anyone is put forward."], ["They join on time", "Travel, documents and joining arranged; relieved crew signed off and sent home."]],
  logistics: [["Tell us what's needed", "Spares, stores, provisions or project cargo, and where it has to be."], ["We source and clear", "Collected, cleared and booked onto the right transport."], ["Delivered alongside", "Landed at the quay, on deck or at the offshore site, with proof of delivery."]],
};
const POS: Record<string, string> = { agency: "center 12%", manning: "center 22%", logistics: "center 20%" };

export default async function Line({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const i = lines.findIndex((x) => x.slug === slug); if (i < 0) notFound();
  const l = lines[i], nxt = lines[(i + 1) % lines.length];
  const site = await getContact();
  return (
    <>
      <PageHero title={l.title} kicker={l.kicker} intro={l.line} img={`/photos/service-${l.slug}.jpg`} pos={POS[l.slug]} crumbs={[{ href: "/services", label: "Services" }, { label: l.title }]}>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href={`/quote?service=${l.slug}`} className="btn btn-gold">Get a {l.title.toLowerCase()} quote</Link>
          {l.slug === "manning" ? <Link href="/careers" className="btn btn-ghost">Apply as a seafarer</Link> : site.whatsapp && <a href={site.whatsapp} target="_blank" rel="noopener" className="btn btn-ghost">Chat on WhatsApp</a>}
        </div>
      </PageHero>

      <section className="bg-paper py-24 lg:py-32">
        <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
          <p className="kicker">What&apos;s covered</p>
          <h2 className="display mt-4 max-w-2xl text-[clamp(2rem,4vw,3.4rem)]">Everything in {l.title.toLowerCase()}, handled by one team.</h2>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {l.items.map((it, n) => (
              <Reveal key={it} delay={(n % 3) * 0.06} className="flex items-start gap-4 rounded-2xl bg-mist p-6">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full tick bg-teal-500/15 text-teal-700"><Icon name="check" className="h-4 w-4" /></span>
                <span className="pt-1.5 font-medium">{it}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="on-dark bg-navy-950 py-24 text-white lg:py-32">
        <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
          <p className="kicker">How it works</p>
          <h2 className="display mt-4 text-[clamp(2rem,4vw,3.4rem)]">Three steps, one contact.</h2>
          <ol className="mt-14 grid gap-10 md:grid-cols-3">
            {FLOW[l.slug].map(([t, d], n) => (
              <li key={t} className="border-t-2 border-gold-400 pt-6">
                <span className="font-display text-sm font-semibold text-gold-400">Step {n + 1}</span>
                <h3 className="display mt-3 text-2xl">{t}</h3>
                <p className="mt-3 text-white/70">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Link href={`/services/${nxt.slug}`} className="group relative isolate block overflow-hidden bg-navy-900 text-white">
        <Image src={`/photos/service-${nxt.slug}.jpg`} alt="" fill sizes="100vw" className="-z-20 object-cover opacity-40 transition-transform duration-700 group-hover:scale-105" style={{ objectPosition: "center 35%" }} />
        <div className="mx-auto flex max-w-[1400px] items-end justify-between gap-6 px-5 py-20 lg:px-10 lg:py-28">
          <div><p className="text-white/70">Next service</p><p className="display mt-3 text-[clamp(2.2rem,6vw,5rem)]">{nxt.title}</p></div>
          <Icon name="arrow" className="mb-4 h-10 w-10 shrink-0 transition-transform duration-300 group-hover:translate-x-3" />
        </div>
      </Link>
      <CtaBand whatsapp={site.whatsapp} />
    </>
  );
}
