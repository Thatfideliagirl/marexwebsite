import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { QuoteForm } from "@/components/QuoteForm";
import { Icon } from "@/components/Icons";
import { getContact } from "@/lib/content";

export const metadata: Metadata = { title: "Request a Quote", description: "Request a quote for shipping agency, crew or marine logistics in Port Harcourt. Four short steps." };

export default async function Quote() {
  const site = await getContact();
  return (
    <div className="grid min-h-screen lg:grid-cols-[0.8fr_1.2fr]">
      <aside className="on-dark relative isolate overflow-hidden bg-navy-950 px-5 pb-12 pt-32 text-white lg:sticky lg:top-0 lg:h-screen lg:px-10 lg:pt-40">
        <Image src="/media/hero-night.jpg" alt="" fill priority sizes="(min-width:1024px) 40vw, 100vw" className="hero-settle -z-20 object-cover opacity-50" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(4,16,30,.7),rgba(4,16,30,.92))]" />
        <div className="hero-rise">
          <p className="kicker">Request a quote</p>
          <h1 className="display mt-5 text-[clamp(2.4rem,5vw,4.6rem)]">Tell us what you need.</h1>
          <p className="mt-6 max-w-sm text-white/75">Four short steps. We only ask what the service needs, and reply with a plan and a written quote.</p>
          <ul className="mt-10 hidden space-y-4 text-white/85 lg:block">
            {["A reference number straight away", "Scope and cost in writing before work starts", "One person from arrival to sailing"].map((t) => (
              <li key={t} className="flex gap-3"><Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />{t}</li>
            ))}
          </ul>
          {site.whatsapp && <p className="mt-10 text-sm text-white/65">Prefer to talk? <a href={site.whatsapp} target="_blank" rel="noopener" className="font-semibold text-white underline underline-offset-4">WhatsApp us</a>{site.phone && <> or call <a href={site.phoneHref} className="font-semibold text-white underline underline-offset-4">{site.phone}</a></>}.</p>}
        </div>
      </aside>
      <section className="bg-mist px-5 py-14 lg:px-16 lg:pt-40">
        <div className="max-w-2xl"><Suspense><QuoteForm /></Suspense></div>
      </section>
    </div>
  );
}
