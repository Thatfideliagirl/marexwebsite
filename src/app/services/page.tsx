import Link from "@/components/Link";
import type { Metadata } from "next";
import { lines } from "@/config/site";
import { PageHero } from "@/components/PageHero";
import { Vessel } from "@/components/Vessel";

export const metadata: Metadata = { title: "Services", description: "Ship agency, crew and marine logistics from Port Harcourt." };
const V = { agency: "osv", manning: "crew", logistics: "barge" } as const;

export default function Services() {
  return (
    <>
      <PageHero title="Three lines of work" intro="Agency, crew and logistics. Open one for the full scope, or go straight to a quote." />
      <section className="bg-white">
        {lines.map((l) => (
          <Link key={l.slug} href={`/services/${l.slug}`} className="group block transition-colors duration-300 odd:bg-white even:bg-mist hover:!bg-navy-950">
            <div className="mx-auto grid max-w-[1400px] items-center gap-6 px-6 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_14rem] lg:px-10 lg:py-20">
              <div>
                <h2 className="display text-[clamp(2.4rem,5vw,4.6rem)] transition-colors group-hover:text-white">{l.title}</h2>
                <p className="mt-2 text-sm text-slate transition-colors group-hover:text-fog">{l.kicker}</p>
              </div>
              <p className="max-w-md text-slate transition-colors group-hover:text-fog">{l.line}</p>
              <Vessel kind={V[l.slug]} className="hidden w-full text-navy-900 transition-all duration-300 group-hover:translate-x-3 group-hover:text-gold-400 lg:block" />
            </div>
          </Link>
        ))}
      </section>
    </>
  );
}
