import Link from "@/components/Link";
import { site } from "@/config/site";
import { Ocean } from "@/components/Ocean";
import { Vessel } from "@/components/Vessel";
import { LocalClock } from "@/components/LocalClock";
import { SplitFlap } from "@/components/SplitFlap";
import { Voyage } from "@/components/Voyage";
import { FleetRail } from "@/components/FleetRail";
import { Faq } from "@/components/Faq";
import { Contours } from "@/components/Contours";

export default function Home() {
  return (
    <>
      {/* Live ocean. The horizon sits at 34% of the height in the shader's camera. */}
      <section className="relative isolate h-[100svh] min-h-[620px] overflow-hidden bg-navy-950 text-white">
        <Ocean className="absolute inset-0 -z-10 h-full w-full" />
        <div className="pointer-events-none absolute left-[58%] top-[34%] -z-10 w-[clamp(80px,11vw,170px)] -translate-y-[88%] sm:left-[54%]">
          <div className="bob"><Vessel kind="osv" lights className="w-full text-[#030a14] [--win:#e0b85c55]" /></div>
        </div>
        <div className="absolute inset-x-0 bottom-0 -z-10 h-[46%] bg-navy-950/45" />
        <div className="grain pointer-events-none absolute inset-0 -z-10 opacity-[0.06] mix-blend-overlay" />

        <div className="mx-auto flex h-full max-w-[1400px] flex-col justify-end px-6 pb-24 lg:px-10 lg:pb-28">
          <h1 className="display text-[clamp(3.1rem,10vw,10rem)]">Ready before<br />you berth.</h1>
          <div className="mt-8 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-md text-lg text-white/85">Ship agency, crew and marine logistics for vessels calling at Port Harcourt.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/quote" className="btn btn-gold">Request a quote</Link>
              <Link href="#lines" className="btn btn-ghost">See what we handle</Link>
            </div>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-navy-950/60">
          <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-6 py-4 text-fog lg:px-10">
            <span className="data whitespace-nowrap">{site.coords.lat} {site.coords.lon}</span>
            <span className="data hidden md:inline">{site.addressShort}</span>
            <span className="data whitespace-nowrap"><span className="hidden sm:inline">Port Harcourt </span><LocalClock /></span>
          </div>
        </div>
      </section>

      {/* The board is the picture here: it shows the work, so the copy stays short. */}
      <section className="bg-white py-24 lg:py-36">
        <div className="mx-auto grid max-w-[1400px] items-center gap-14 px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:px-10">
          <div>
            <h2 className="display text-[clamp(2.1rem,4.6vw,4rem)]">Agency, crew and logistics on one desk</h2>
            <p className="mt-6 max-w-sm text-slate">One team handles the papers, the people and the stores, so nothing waits between the quay and the ship.</p>
          </div>
          <div className="rounded-lg bg-navy-950 p-5 sm:p-8">
            <div className="mb-5 flex justify-between text-sm text-fog"><span>Now handling</span><span className="hidden md:inline">Line</span></div>
            <SplitFlap />
            <div className="mt-6 flex justify-between pt-1 text-fog"><span className="data">MAREX PHC</span><span className="data"><LocalClock /></span></div>
          </div>
        </div>
      </section>

      <Voyage />

      <section className="bg-white py-24 lg:py-36">
        <div className="mx-auto grid max-w-[1400px] gap-14 px-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:px-10">
          <p className="display-soft text-[clamp(1.7rem,3.6vw,3.2rem)]">
            A ship in port needs its papers cleared, its crew in place and its stores at the quay, often on the same day. <span className="text-slate">MAREX exists to do all three without the owner chasing three companies.</span>
          </p>
          <div className="space-y-7 lg:pt-3">
            <p><strong className="font-semibold">Quotes in writing.</strong> <span className="text-slate">Scope is agreed before any work starts.</span></p>
            <p><strong className="font-semibold">Papers checked.</strong> <span className="text-slate">Documents and certificates are verified, never assumed.</span></p>
            <p><strong className="font-semibold">One contact.</strong> <span className="text-slate">The same person from arrival to sailing.</span></p>
            <Link href="/about" className="inline-flex min-h-11 items-center gap-2 font-semibold text-navy-700 underline-offset-4 hover:underline">About MAREX →</Link>
          </div>
        </div>
      </section>

      <section className="overflow-hidden bg-mist py-24 lg:py-36">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="display text-[clamp(2.1rem,4.6vw,4rem)]">On the water</h2>
            <p className="text-sm text-slate">Drag or scroll sideways to see the fleet</p>
          </div>
          <div className="mt-12"><FleetRail /></div>
        </div>
      </section>

      <section className="bg-white py-24 lg:py-36">
        <div className="mx-auto grid max-w-[1400px] gap-14 px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:px-10">
          <div>
            <h2 className="display text-[clamp(2.1rem,4.2vw,3.6rem)]">Before you ask</h2>
            <Link href="/faq" className="mt-6 inline-flex min-h-11 items-center font-semibold text-navy-700 underline-offset-4 hover:underline">All questions →</Link>
          </div>
          <Faq />
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-navy-950 py-28 text-white lg:py-40">
        <Contours className="drift absolute inset-0 -z-10 h-full w-full text-teal-400/15" rings={18} />
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <h2 className="display text-[clamp(2.6rem,8.4vw,8rem)]">What&apos;s coming<br />into port?</h2>
          <p className="mt-8 max-w-md text-lg text-fog">Tell us the vessel and the date. A short message is enough to start.</p>
          <Link href="/quote" className="btn btn-gold mt-10">Start a quote →</Link>
        </div>
      </section>
    </>
  );
}
