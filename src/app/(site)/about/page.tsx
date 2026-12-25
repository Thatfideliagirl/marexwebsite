import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/Link";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Icon } from "@/components/Icons";
import { MissionVision } from "@/components/MissionVision";
import { getContact } from "@/lib/content";
import { site as brand, lines } from "@/config/site";
import { slogan } from "@/config/company";

export const metadata: Metadata = { title: "About MAREX", description: "About Marine Experts Shipping Company Ltd (MAREX): our mission, vision, how we work and our Port Harcourt office." };

const WAYS = [
  { icon: "doc", t: "Quotes in writing", d: "Scope and cost agreed before any work starts. No surprises on the final invoice." },
  { icon: "shield", t: "Papers checked", d: "Vessel documents and seafarer certificates verified, never assumed." },
  { icon: "user", t: "One contact", d: "The same person from arrival to sailing, reachable on the phone and WhatsApp." },
];

export default async function About() {
  const site = await getContact();
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`;
  return (
    <>
      <PageHero title="One desk for ships, crews and cargo." kicker="About MAREX" img="/photos/about-team.jpg" pos="center 30%" crumbs={[{ label: "About" }]}
        intro={`${brand.legalName}, trading as MAREX: ship agency, manning and marine logistics from Port Harcourt.`} />

      <section className="bg-paper py-24 lg:py-36">
        <div className="mx-auto grid max-w-[1400px] items-center gap-14 px-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-20 lg:px-10">
          <div>
            <p className="kicker">Our story</p>
            <p className="display-soft mt-6 text-[clamp(1.6rem,3vw,2.6rem)] !leading-[1.2]">Owners and operators were dealing with an agent, a manning office and a supplier for one port call. <span className="text-slate">MAREX puts all three behind one desk.</span></p>
            <p className="mt-8 max-w-xl text-lg text-slate">We work for shipowners, operators, charterers and offshore contractors who need things done properly at Nigerian ports and offshore: papers filed on time, crews that are who their certificates say they are, and supplies that arrive before the vessel sails.</p>
          </div>
          <Reveal className="relative aspect-[4/5] overflow-hidden rounded-3xl sm:aspect-[5/4] lg:aspect-[4/5]">
            <Image src="/photos/service-agency.jpg" alt="MAREX agent and ship's officer checking papers on the bridge" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
          </Reveal>
        </div>
      </section>

      <section className="bg-sand py-24 lg:py-36"><MissionVision heading={false} /></section>

      <section className="bg-paper py-24 lg:py-36">
        <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
          <p className="kicker">How we work</p>
          <h2 className="display mt-4 max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]">{slogan}</h2>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {WAYS.map((w, i) => (
              <Reveal key={w.t} delay={i * 0.08} className="rounded-3xl bg-mist p-8 lg:p-10">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy-900 text-gold-400"><Icon name={w.icon} className="h-6 w-6" /></span>
                <h3 className="display mt-8 text-2xl">{w.t}</h3>
                <p className="mt-3 text-slate">{w.d}</p>
              </Reveal>
            ))}
          </div>
          <div className="mt-16 grid gap-4 border-t border-ink/10 pt-10 sm:grid-cols-3">
            {lines.map((l) => (
              <Link key={l.slug} href={`/services/${l.slug}`} className="group flex items-center justify-between gap-4 rounded-2xl px-1 py-3">
                <span><span className="block text-sm text-slate">{l.kicker}</span><span className="display text-xl transition-colors group-hover:text-teal-700">{l.title}</span></span>
                <Icon name="arrow" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="on-dark bg-navy-950 py-24 text-white lg:py-32">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:px-10">
          <div>
            <p className="kicker">Visit us</p>
            <h2 className="display mt-4 text-[clamp(2rem,4.6vw,4rem)]">Our office in Port Harcourt</h2>
            <p className="mt-6 flex max-w-md gap-3 text-lg text-white/80"><Icon name="pin" className="mt-1 h-5 w-5 shrink-0 text-gold-400" />{site.address}</p>
            {site.hours && <p className="mt-3 flex max-w-md gap-3 text-white/70"><Icon name="clock" className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />{site.hours}</p>}
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <a href={map} target="_blank" rel="noopener" className="btn btn-gold">Open in Google Maps</a>
            <Link href="/contact" className="btn btn-ghost">Contact us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
