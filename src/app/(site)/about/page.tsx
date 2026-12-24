import type { Metadata } from "next";
import Link from "@/components/Link";
import { PageHero } from "@/components/PageHero";
import { getContact } from "@/lib/content";
import { site as brand } from "@/config/site";
import { MissionVision } from "@/components/MissionVision";
import { slogan } from "@/config/company";

export const metadata: Metadata = { title: "About MAREX", description: "About Marine Experts Shipping Company Ltd (MAREX): our mission, vision and Port Harcourt office." };

export default async function About() {
  const site = await getContact();
  return (
    <>
      <PageHero title="About MAREX" intro={`${slogan} ${brand.legalName}, trading as MAREX: ship agency, crew and marine logistics from Port Harcourt.`} />
      <section className="bg-paper py-24 lg:py-36">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <p className="display-soft max-w-5xl text-[clamp(1.7rem,3.4vw,3rem)]">Owners and operators were dealing with an agent, a manning office and a supplier for one port call. <span className="text-slate">MAREX puts all three behind one desk.</span></p>
          <dl className="mt-20 grid max-w-5xl gap-10 sm:grid-cols-[10rem_minmax(0,1fr)]">
            <dt className="font-semibold">Registrations and HSE</dt><dd className="text-slate">Licences, certifications and the HSE policy appear here once they have been verified.</dd>
          </dl>
        </div>
      </section>
      <section className="bg-sand py-24 lg:py-36"><MissionVision /></section>
      <section className="on-dark bg-navy-950 py-24 text-white lg:py-32">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-end justify-between gap-10 px-6 lg:px-10">
          <div>
            <p className="kicker">Visit us</p>
            <h2 className="display mt-4 text-[clamp(2rem,4.6vw,4rem)]">Our office in Port Harcourt</h2>
            <p className="mt-6 max-w-sm text-fog">{site.address}</p>
          </div>
          <Link href="/contact" className="btn btn-ghost">Contact us</Link>
        </div>
      </section>
    </>
  );
}
