import type { Metadata } from "next";
import Link from "@/components/Link";
import { PageHero } from "@/components/PageHero";
import { SimpleForm } from "@/components/SimpleForm";
import { Icon } from "@/components/Icons";
import { getContact } from "@/lib/content";

export const metadata: Metadata = { title: "Contact", description: "Call, WhatsApp, email or visit MAREX at Km 10 Eleme-Akpajo Expressway, Port Harcourt." };

export default async function Contact() {
  const site = await getContact();
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`;
  const ways = [
    site.whatsapp && { icon: "chat", t: "WhatsApp", v: "Fastest reply", href: site.whatsapp, ext: true },
    site.phone && { icon: "phone", t: "Call", v: site.phone, href: site.phoneHref },
    site.email && { icon: "mail", t: "Email", v: site.email, href: `mailto:${site.email}` },
    { icon: "pin", t: "Visit", v: site.address, href: map, ext: true },
    site.instagram && { icon: "insta", t: "Instagram", v: "@marexshipping", href: site.instagram, ext: true },
  ].filter(Boolean) as { icon: string; t: string; v: string; href: string; ext?: boolean }[];
  return (
    <>
      <PageHero title="Talk to MAREX" kicker="Contact" img="/photos/fleet-tug.jpg" pos="center 55%" crumbs={[{ label: "Contact" }]}
        intro="Questions, partnerships or press. For prices, the quote form is quicker." />
      <section className="bg-mist py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 lg:px-10">
          <div className="min-w-0">
            <ul className="grid gap-3">
              {ways.map((w) => (
                <li key={w.t}>
                  <a href={w.href} {...(w.ext ? { target: "_blank", rel: "noopener" } : {})} className="group flex items-center gap-5 rounded-2xl bg-paper p-5 ring-1 ring-ink/8 transition hover:ring-teal-500/50">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy-900 text-gold-400"><Icon name={w.icon} className="h-6 w-6" /></span>
                    <span className="min-w-0 flex-1"><span className="block text-sm text-slate">{w.t}</span><span className="block break-all font-semibold sm:break-words">{w.v}</span></span>
                    <Icon name="arrow" className="h-5 w-5 shrink-0 text-slate transition-transform group-hover:translate-x-1" />
                  </a>
                </li>
              ))}
            </ul>
            {site.hours && <p className="mt-6 flex gap-3 text-slate"><Icon name="clock" className="mt-0.5 h-5 w-5 shrink-0" />{site.hours}</p>}
            <div className="mt-8 rounded-2xl bg-navy-950 p-7 text-white">
              <p className="font-display text-xl font-semibold">Need a price?</p>
              <p className="mt-2 text-white/70">The quote form asks only what your service needs, and you get a reference straight away.</p>
              <Link href="/quote" className="btn btn-gold mt-5">Request a quote</Link>
            </div>
          </div>
          <div className="rounded-3xl bg-paper p-6 shadow-sm ring-1 ring-ink/8 sm:p-10">
            <h2 className="display text-[clamp(1.6rem,3vw,2.2rem)]">Send us a message</h2>
            <p className="mt-2 mb-8 text-slate">We reply by email, usually the same working day.</p>
            <SimpleForm kind="contact" />
          </div>
        </div>
      </section>
    </>
  );
}
