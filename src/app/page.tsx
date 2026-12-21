import Link from "next/link";
import { site } from "@/config/site";
import { Ocean } from "@/components/Ocean";
import { Vessel } from "@/components/Vessel";
import { Reveal } from "@/components/Reveal";
import { LocalClock } from "@/components/LocalClock";
import { SplitFlap } from "@/components/SplitFlap";
import { Voyage } from "@/components/Voyage";
import { FleetRail } from "@/components/FleetRail";
import { Faq } from "@/components/Faq";
import { Contours } from "@/components/Contours";

export default function Home() {
  return (
    <>
      {/* HERO: live ocean */}
      <section className="relative isolate h-[100svh] min-h-[620px] overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,#040d18_0%,#0d2440_30%,#3a3a3c_34%,#06111f_35%,#020810_100%)]" />
        <Ocean className="absolute inset-0 -z-10 h-full w-full" />
        {/* vessel riding the horizon (horizon sits at 34% of height in the shader camera) */}
        <div className="pointer-events-none absolute left-[58%] top-[34%] -z-10 w-[clamp(80px,11vw,170px)] sm:left-[54%] -translate-y-[88%]">
          <div className="bob"><Vessel kind="osv" lights className="w-full text-[#030a14] [--win:#e0b85c55]" /></div>
        </div>
        <div className="absolute inset-x-0 bottom-0 -z-10 h-[62%] bg-gradient-to-t from-navy-950 via-navy-950/70 to-transparent" />
        <div className="grain pointer-events-none absolute inset-0 -z-10 opacity-[0.06] mix-blend-overlay" />

        <div className="mx-auto flex h-full max-w-[1400px] flex-col justify-end px-6 pb-24 lg:px-10 lg:pb-28">
          <Reveal y={40}>
            <p className="label hidden text-teal-400 sm:block">{site.legalName}</p>
            <h1 className="display mt-5 text-[clamp(3.2rem,10.5vw,10.5rem)]">Ready before<br />you <span className="text-gold-400">berth.</span></h1>
          </Reveal>
          <Reveal delay={0.15} className="mt-8 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-md text-lg leading-relaxed text-white/75">{site.description}</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/quote" className="label rounded-full bg-gold-400 px-7 py-4 font-medium text-navy-950 transition hover:bg-white">Request a Quote</Link>
              <Link href="#lines" className="label rounded-full border border-white/30 px-7 py-4 backdrop-blur-sm transition hover:bg-white/10">Start the voyage ↓</Link>
            </div>
          </Reveal>
        </div>
        <div className="absolute inset-x-0 bottom-0 border-t border-white/10">
          <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-6 py-4 text-white/50 lg:px-10">
            <span className="label whitespace-nowrap">{site.coords.lat} · {site.coords.lon}</span>
            <span className="label hidden md:inline">{site.addressShort}</span>
            <span className="label whitespace-nowrap"><span className="hidden sm:inline">Port Harcourt </span><LocalClock /></span>
          </div>
        </div>
      </section>

      {/* PORT CALL BOARD */}
      <section className="bg-white py-24 lg:py-36">
        <div className="mx-auto grid max-w-[1400px] items-center gap-14 px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-10">
          <Reveal>
            <p className="label text-teal-500">Port call board</p>
            <h2 className="display mt-4 text-[clamp(2.2rem,5vw,4.4rem)]">One desk.<br />Every line.</h2>
            <p className="mt-6 max-w-sm leading-relaxed text-ink/60">Agency, crew and logistics run from the same team, so nothing falls between the quay and the ship.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="rounded-md bg-navy-950 p-5 shadow-[0_40px_80px_-40px_rgba(6,15,28,.7)] sm:p-8">
              <div className="label mb-5 flex justify-between text-white/40"><span>Service</span><span className="hidden md:inline">Line · Status</span></div>
              <SplitFlap />
              <div className="label mt-5 flex justify-between border-t border-white/10 pt-4 text-white/40"><span>MAREX · PHC</span><span><LocalClock /></span></div>
            </div>
          </Reveal>
        </div>
      </section>

      <Voyage />

      {/* BRIDGE TEASER */}
      <section className="bg-white py-24 lg:py-36">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <Reveal>
            <p className="label text-teal-500">The Bridge</p>
            <p className="display-soft mt-6 max-w-5xl text-[clamp(1.8rem,4vw,3.6rem)]">
              A ship in port needs its papers cleared, its crew in place and its stores at the quay. <span className="text-ink/35">Usually on the same day. That is the job we built MAREX to do.</span>
            </p>
          </Reveal>
          <div className="mt-16 grid gap-px bg-ink/10 sm:grid-cols-3">
            {[["Clear quotes", "Scope agreed in writing before work starts."], ["Checked papers", "Documents and certificates verified, never assumed."], ["One contact", "The same desk from arrival to sail-away."]].map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.08} className="bg-white py-8 sm:px-8 sm:first:pl-0">
                <p className="label text-gold-500">0{i + 1}</p>
                <p className="display mt-6 text-xl">{t}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink/60">{d}</p>
              </Reveal>
            ))}
          </div>
          <Link href="/about" className="label mt-12 inline-flex items-center gap-3 text-navy-800 transition-all hover:gap-5">Step onto the bridge <span aria-hidden>→</span></Link>
        </div>
      </section>

      {/* FLEET */}
      <section className="overflow-hidden bg-paper py-24 lg:py-36">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="label text-teal-500">Fleet · Marine resources</p>
              <h2 className="display mt-4 text-[clamp(2.2rem,5vw,4.4rem)]">On the water</h2>
            </div>
            <p className="label text-ink/45">Drag to browse →</p>
          </Reveal>
          <Reveal delay={0.1} className="mt-14"><FleetRail /></Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-24 lg:py-36">
        <div className="mx-auto grid max-w-[1400px] gap-14 px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-10">
          <Reveal>
            <p className="label text-teal-500">Before You Ask</p>
            <h2 className="display mt-4 text-[clamp(2.2rem,4.4vw,3.8rem)]">Straight<br />answers</h2>
            <Link href="/faq" className="label mt-8 inline-flex gap-3 text-navy-800 hover:gap-5">All questions →</Link>
          </Reveal>
          <Reveal delay={0.1}><Faq /></Reveal>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="relative isolate overflow-hidden bg-navy-950 py-28 text-white lg:py-40">
        <Contours className="drift absolute inset-0 -z-10 h-full w-full text-teal-400/15" rings={18} />
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <Reveal>
            <p className="label text-gold-400">Request a Quote</p>
            <Link href="/quote" className="group mt-6 block">
              <span className="display block text-[clamp(2.8rem,9vw,8.6rem)] transition-colors duration-500 group-hover:text-gold-400">What&apos;s coming<br />into port?</span>
              <span className="label mt-10 inline-flex items-center gap-4 rounded-full border border-white/25 px-7 py-4 transition-all duration-500 group-hover:gap-8 group-hover:border-gold-400 group-hover:bg-gold-400 group-hover:text-navy-950">Start a quote <span aria-hidden>→</span></span>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
