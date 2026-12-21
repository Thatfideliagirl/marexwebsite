import Image from "next/image";
import Link from "@/components/Link";
import { site } from "@/config/site";
import { Hero } from "@/components/Hero";
import { Voyage } from "@/components/Voyage";
import { Steps } from "@/components/Steps";
import { Faq } from "@/components/Faq";
import { Scenes } from "@/components/Scenes";
import team from "../../public/photos/about-team.jpg";
import osv from "../../public/photos/fleet-osv.jpg";
import crewboat from "../../public/photos/fleet-crewboat.jpg";
import tug from "../../public/photos/fleet-tug.jpg";
import { Reveal } from "@/components/Reveal";

const FLEET = [
  { img: osv, t: "Offshore supply vessels", d: "Deck cargo, fuel, water and stores to offshore sites." },
  { img: crewboat, t: "Crew boats", d: "Fast crew transfers between shore and offshore." },
  { img: tug, t: "Harbour tugs", d: "Berthing, towing and harbour assistance." },
];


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
          <Reveal className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-brand sm:aspect-[5/4] lg:aspect-[4/5]">
            <Image src={team} alt="MAREX agent, ship's officer and port worker on the quay" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" placeholder="blur" />
            <p className="absolute bottom-5 left-5 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md">Km 10 Eleme-Akpajo Expressway, Port Harcourt</p>
          </Reveal>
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
      <section data-scene="var(--color-mist)" className="py-24 lg:py-36">
        <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="kicker">Fleet & marine resources</p>
              <h2 className="display mt-4 text-[clamp(2rem,4.2vw,3.6rem)]">Vessels we can arrange.</h2>
              <p className="mt-5 max-w-xl text-slate">Supply vessels, crew boats and tugs for charter, crew transfer and project support. Tell us the job and we&apos;ll match the vessel.</p>
            </div>
            <Link href="/fleet" className="btn btn-dark">See the fleet</Link>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {FLEET.map((v, i) => (
              <Reveal key={v.t} delay={i * 0.12} className="group overflow-hidden rounded-3xl bg-paper shadow-sm ring-1 ring-ink/8">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src={v.img} alt={v.t} fill sizes="(min-width:768px) 33vw, 100vw" placeholder="blur" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
                </div>
                <div className="p-6">
                  <h3 className="display text-xl">{v.t}</h3>
                  <p className="mt-2 text-sm text-slate">{v.d}</p>
                  <Link href="/quote?service=logistics" className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-navy-700">Ask about availability <span className="transition-transform duration-300 group-hover:translate-x-1">→</span></Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FAQ */}
      <section data-scene="#0b4f5c" className="surface-dark on-dark py-24 text-white lg:py-36">
        <div className="mx-auto grid max-w-[1400px] gap-14 px-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:px-10">
          <div>
            <p className="kicker">Questions</p>
            <h2 className="display mt-4 text-[clamp(2rem,4.2vw,3.6rem)]">Before you set sail.</h2>
            <p className="mt-6 max-w-sm text-slate">Shipowner, seafarer or partner: whoever you are, your answers are here.</p>
            <Link href="/faq" className="btn btn-ghost mt-8">See all questions</Link>
          </div>
          <Faq />
        </div>
      </section>

      {/* 6. Call to action */}
      <section data-scene="#04101e" className="cta on-dark relative isolate overflow-hidden py-32 text-white lg:py-44">
        <div aria-hidden className="cta-bg absolute inset-0 -z-10 bg-cover bg-center" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(4,16,30,.92),rgba(4,16,30,.6)_50%,rgba(4,16,30,.92))]" />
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
