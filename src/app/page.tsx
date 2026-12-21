import Image from "next/image";
import Link from "@/components/Link";
import { site } from "@/config/site";
import { Hero } from "@/components/Hero";
import { Voyage } from "@/components/Voyage";
import { Steps } from "@/components/Steps";
import { FleetRail } from "@/components/FleetRail";
import { Faq } from "@/components/Faq";
import { Scenes } from "@/components/Scenes";
import { Vessel } from "@/components/Vessel";
import mark from "../../public/brand/marex-mark-light.png";

const WAVES = "M0 40 Q 50 10 100 40 T 200 40 T 300 40 T 400 40 T 500 40 T 600 40 T 700 40 T 800 40";

export default function Home() {
  return (
    <>
      <Scenes />
      <Hero />

      {/* 1. What we do: the ship sails to each service as you scroll */}
      <Voyage />

      {/* 2. About MAREX */}
      <section data-scene="var(--color-paper)" className="py-24 lg:py-36">
        <div className="mx-auto grid max-w-[1400px] items-center gap-14 px-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20 lg:px-10">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-brand sm:aspect-[5/4] lg:aspect-[4/5]">
            <Image src={mark} alt="" className="absolute left-1/2 top-[38%] w-[58%] -translate-x-1/2 -translate-y-1/2 opacity-95" sizes="400px" />
            <svg viewBox="0 0 800 80" preserveAspectRatio="none" className="drift absolute inset-x-0 bottom-[14%] h-14 w-[110%] text-teal-500/50" aria-hidden><path d={WAVES} fill="none" stroke="currentColor" strokeWidth="3" /></svg>
            <svg viewBox="0 0 800 80" preserveAspectRatio="none" className="absolute inset-x-0 bottom-[8%] h-14 w-full text-white/15" aria-hidden><path d={WAVES} fill="none" stroke="currentColor" strokeWidth="2" /></svg>
            <p className="absolute bottom-6 left-6 rounded-full bg-white/10 px-4 py-2 text-sm text-white backdrop-blur">Km 10 Eleme-Akpajo Expressway, Port Harcourt</p>
          </div>
          <div>
            <p className="kicker">About MAREX</p>
            <h2 className="display mt-4 text-[clamp(2rem,4.2vw,3.6rem)]">A Port Harcourt team for ships, crews and cargo.</h2>
            <p className="mt-6 max-w-xl text-lg text-slate">
              Marine Experts Shipping Company Ltd (MAREX) is a ship agency, manning and marine logistics company in Port Harcourt.
              We work for shipowners, operators, charterers and offshore contractors who need things done properly at Nigerian ports and offshore.
            </p>
            <dl className="mt-10 grid gap-6 sm:grid-cols-3">
              {[["Quotes in writing", "Scope and cost agreed before any work starts."], ["Papers checked", "Documents and certificates verified, never assumed."], ["One contact", "The same person from arrival to sailing."]].map(([t, d]) => (
                <div key={t} className="border-t-2 border-gold-400 pt-4"><dt className="font-display font-bold">{t}</dt><dd className="mt-2 text-sm text-slate">{d}</dd></div>
              ))}
            </dl>
            <Link href="/about" className="btn btn-dark mt-10">Read our story</Link>
          </div>
        </div>
      </section>

      {/* 3. How it works */}
      <section data-scene="#062343" className="on-dark py-24 text-white lg:py-36">
        <div className="mx-auto grid max-w-[1400px] gap-14 px-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:px-10">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="kicker">How it works</p>
            <h2 className="display mt-4 text-[clamp(2rem,4.2vw,3.6rem)]">From first message to sailing, in four steps.</h2>
            <p className="mt-6 max-w-md text-white/70">No chasing three companies. You talk to one team, and you always know what happens next.</p>
            <Link href="/quote" className="btn btn-gold mt-9">Start with step one</Link>
          </div>
          <Steps />
        </div>
      </section>

      {/* 4. Fleet */}
      <section data-scene="var(--color-mist)" className="overflow-hidden py-24 lg:py-36">
        <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="kicker">Fleet & marine resources</p>
              <h2 className="display mt-4 text-[clamp(2rem,4.2vw,3.6rem)]">Vessels we can put to work.</h2>
              <p className="mt-5 max-w-xl text-slate">Supply vessels, crew boats, tugs and barges available through MAREX for charter and project support. Full particulars on request.</p>
            </div>
            <p className="text-sm font-semibold text-slate">Drag to see more →</p>
          </div>
          <div className="mt-12"><FleetRail /></div>
        </div>
      </section>

      {/* 5. FAQ */}
      <section data-scene="var(--color-paper)" className="py-24 lg:py-36">
        <div className="mx-auto grid max-w-[1400px] gap-14 px-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:px-10">
          <div>
            <p className="kicker">Questions</p>
            <h2 className="display mt-4 text-[clamp(2rem,4.2vw,3.6rem)]">Before you set sail.</h2>
            <p className="mt-6 max-w-sm text-slate">Shipowner, seafarer or partner: whoever you are, your answers are here.</p>
            <Link href="/faq" className="mt-6 inline-flex min-h-11 items-center font-semibold text-navy-700 underline-offset-4 hover:underline">See all questions →</Link>
          </div>
          <Faq />
        </div>
      </section>

      {/* 6. Call to action */}
      <section data-scene="#04101e" className="on-dark relative isolate overflow-hidden py-28 text-white lg:py-40">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40">
          <div className="sail absolute bottom-10 w-40 [animation-duration:60s]"><div className="bob"><Vessel kind="tug" lights className="ship-lights w-full text-teal-500/70 [--win:#e0b85c55]" /></div></div>
          <svg viewBox="0 0 800 80" preserveAspectRatio="none" className="absolute bottom-6 h-12 w-full text-teal-500/40"><path d={WAVES} fill="none" stroke="currentColor" strokeWidth="2.5" /></svg>
          <svg viewBox="0 0 800 80" preserveAspectRatio="none" className="drift absolute bottom-0 h-12 w-[110%] text-white/10"><path d={WAVES} fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        </div>
        <div className="mx-auto max-w-[1400px] px-5 text-center lg:px-10">
          <p className="kicker justify-center">Ready when you are</p>
          <h2 className="display mx-auto mt-5 max-w-4xl text-[clamp(2.3rem,6vw,5.4rem)]">Have a vessel coming into Port Harcourt?</h2>
          <p className="mx-auto mt-7 max-w-xl text-lg text-white/75">Tell us the vessel, the port and the date. We reply with a plan and a written quote.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/quote" className="btn btn-gold">Request a quote</Link>
            {site.whatsapp && <a href={site.whatsapp} target="_blank" rel="noopener" className="btn btn-ghost">Chat on WhatsApp</a>}
          </div>
        </div>
      </section>
    </>
  );
}
