import Link from "next/link";
import { site, lines, faqs } from "@/config/site";
import { Contours } from "@/components/Contours";
import { Reveal } from "@/components/Reveal";
import { LocalClock } from "@/components/LocalClock";

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-navy-950 text-white">
        {/* Swap this for <video> once footage is approved; poster + reduced-motion fallback stay. */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_72%_35%,#14355f_0%,#0a1a2f_45%,#060f1c_100%)]" />
        <Contours className="drift absolute inset-0 -z-10 h-full w-full text-teal-400/25" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-navy-950 to-transparent" />

        {/* beacon marking the base */}
        <div className="absolute right-[14%] top-[62%] hidden lg:block">
          <span className="beacon relative block h-3 w-3 rounded-full bg-gold-400" />
          <span className="label absolute left-6 top-[-4px] whitespace-nowrap text-gold-400">Port Harcourt · Base</span>
        </div>

        <div className="mx-auto w-full max-w-[1400px] px-6 pb-16 pt-40 lg:px-10 lg:pb-20">
          <p className="label text-teal-400">MAREX · {site.legalName}</p>
          <h1 className="mt-6 max-w-[16ch] font-display text-[clamp(2.9rem,8.2vw,7.6rem)] font-light leading-[0.98] tracking-[-0.02em]">
            One desk for the port, the crew <em className="text-gold-400 not-italic">and</em> the cargo.
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/75">
            Shipping agency, manning and marine logistics for shipowners, vessel operators and offshore companies — run from Port Harcourt, Nigeria.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/#hail" className="label rounded-full bg-gold-400 px-8 py-4 font-medium text-navy-950 transition hover:bg-white">Request a Quote</Link>
            <Link href="/#lines" className="label rounded-full border border-white/30 px-8 py-4 text-white transition hover:border-white hover:bg-white/10">See the three lines</Link>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-x-10 gap-y-2 px-6 py-5 text-white/55 lg:px-10">
            <span className="label">{site.coords.lat} · {site.coords.lon}</span>
            <span className="label hidden md:inline">Km 10 Eleme-Akpajo Expressway</span>
            <span className="label"><LocalClock /></span>
          </div>
        </div>
      </section>

      {/* THE BRIDGE */}
      <section id="bridge" className="scroll-mt-20 bg-white py-28 lg:py-40">
        <div className="mx-auto grid max-w-[1400px] gap-16 px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-10">
          <Reveal>
            <p className="label text-teal-500">The Bridge</p>
            <p className="label mt-2 text-ink/45">Who we are</p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="font-display text-[clamp(1.8rem,3.6vw,3.2rem)] font-light leading-[1.18] tracking-[-0.01em]">
              A vessel in port needs paperwork cleared, people in the right place and supplies at the quay — usually all at once.
              <span className="text-ink/45"> We built MAREX so shipowners and operators deal with one team for all three.</span>
            </p>
            <div className="mt-14 grid gap-10 border-t border-ink/10 pt-10 sm:grid-cols-3">
              {[
                ["Plain answers", "Clear scope and a clear quote, before work starts."],
                ["Checked papers", "Documents and certificates verified, not assumed."],
                ["One line of contact", "A named desk that stays with the call from arrival to close-out."],
              ].map(([t, d]) => (
                <div key={t}>
                  <p className="font-display text-xl">{t}</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink/60">{d}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* LINES OF WORK */}
      <section id="lines" className="relative scroll-mt-20 overflow-hidden bg-paper py-28 lg:py-40">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <Reveal>
            <p className="label text-teal-500">Lines of Work</p>
            <h2 className="mt-4 max-w-3xl font-display text-[clamp(2.2rem,5vw,4.4rem)] font-light leading-[1.04] tracking-[-0.02em]">Three lines. One voyage.</h2>
          </Reveal>

          <div className="relative mt-20">
            <div className="absolute bottom-0 left-[11px] top-2 hidden w-px bg-gradient-to-b from-gold-500 via-teal-500/60 to-transparent lg:block" />
            {lines.map((l, i) => (
              <Reveal key={l.slug} delay={0.05}>
                <article className="group relative grid gap-8 border-t border-ink/12 py-14 lg:grid-cols-[3.2rem_1fr_1.1fr] lg:gap-10 lg:py-16">
                  <span className="relative z-10 mt-2 hidden h-6 w-6 items-center justify-center rounded-full border border-gold-500 bg-paper lg:flex">
                    <span className="h-2 w-2 rounded-full bg-gold-500 transition-transform duration-500 group-hover:scale-150" />
                  </span>
                  <div>
                    <p className="label text-ink/45">{l.n} · {l.kicker}</p>
                    <h3 className="mt-4 font-display text-[clamp(2.4rem,5vw,4.6rem)] font-light leading-none tracking-[-0.02em]">{l.title}</h3>
                    <Link href={`/#hail`} className="label mt-8 inline-flex items-center gap-3 text-navy-800 transition-all group-hover:gap-5">
                      Enquire about {l.title.toLowerCase()} <span aria-hidden>→</span>
                    </Link>
                  </div>
                  <div>
                    <p className="text-lg leading-relaxed text-ink/70">{l.blurb}</p>
                    <ul className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                      {l.items.map((it) => (
                        <li key={it} className="flex items-baseline gap-3 text-sm text-ink/80">
                          <span className="h-px w-4 shrink-0 translate-y-[-3px] bg-teal-500" />{it}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* HOW WE WORK */}
      <section id="how" className="relative scroll-mt-20 overflow-hidden bg-navy-900 py-28 text-white lg:py-40">
        <Contours className="absolute -right-1/4 top-0 h-full w-[130%] text-white/[0.05]" rings={16} />
        <div className="relative mx-auto max-w-[1400px] px-6 lg:px-10">
          <Reveal>
            <p className="label text-teal-400">How We Work</p>
            <h2 className="mt-4 max-w-2xl font-display text-[clamp(2.2rem,5vw,4.4rem)] font-light leading-[1.04] tracking-[-0.02em]">From first message to close-out.</h2>
          </Reveal>
          <div className="mt-20 grid gap-px overflow-hidden rounded-sm bg-white/10 md:grid-cols-2 lg:grid-cols-4">
            {[
              ["01", "Brief", "You tell us the vessel, the port and what you need. A short message is enough to start."],
              ["02", "Quote", "We confirm scope and send a quotation based on your requirements."],
              ["03", "Run", "We coordinate agencies, people and supplies, and keep you updated as it moves."],
              ["04", "Close out", "Documents and records are wrapped up and handed back in order."],
            ].map(([n, t, d], i) => (
              <Reveal key={n} delay={i * 0.08} className="bg-navy-900 p-8 lg:p-10">
                <p className="label text-gold-400">{n}</p>
                <p className="mt-10 font-display text-3xl font-light">{t}</p>
                <p className="mt-4 text-sm leading-relaxed text-white/60">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 bg-white py-28 lg:py-40">
        <div className="mx-auto grid max-w-[1400px] gap-16 px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-10">
          <Reveal>
            <p className="label text-teal-500">Before You Ask</p>
            <h2 className="mt-4 font-display text-[clamp(2.2rem,4.4vw,3.8rem)] font-light leading-[1.05] tracking-[-0.02em]">Straight answers to the usual questions.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            {["Shipowners & operators", "Seafarers", "Partners"].map((g) => (
              <div key={g} className="mb-12 last:mb-0">
                <p className="label mb-2 text-ink/45">{g}</p>
                {faqs.filter((f) => f.group === g).map((f) => (
                  <details key={f.q} className="group border-b border-ink/12">
                    <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 font-display text-xl leading-snug">
                      {f.q}
                      <span className="plus label shrink-0 text-2xl text-gold-500 transition-transform duration-300">+</span>
                    </summary>
                    <p className="max-w-2xl pb-7 leading-relaxed text-ink/65">{f.a}</p>
                  </details>
                ))}
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* HAIL US */}
      <section id="hail" className="relative isolate scroll-mt-20 overflow-hidden bg-navy-950 py-28 text-white lg:py-40">
        <Contours className="absolute inset-0 -z-10 h-full w-full text-teal-400/15" rings={18} />
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <Reveal>
            <p className="label text-gold-400">Hail Us</p>
            <h2 className="mt-4 max-w-4xl font-display text-[clamp(2.6rem,6.4vw,6rem)] font-light leading-[1] tracking-[-0.02em]">Tell us what is coming into port.</h2>
            <p className="mt-8 max-w-xl text-lg text-white/70">The quote form is next on the build. Until then: {site.address}.</p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
