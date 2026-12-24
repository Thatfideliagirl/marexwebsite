import Link from "@/components/Link";
import { site as brand, nav, lines } from "@/config/site";
import type { Contact } from "@/lib/content";
import { Newsletter } from "./Newsletter";
import Image from "next/image";
import lockup from "../../public/brand/marex-logo-light.png";

export function Footer({ contact: site }: { contact: Contact }) {
  return (
    <footer className="relative overflow-hidden bg-navy-950 text-fog">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="grid gap-12 py-16 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)_minmax(0,0.7fr)_minmax(0,1fr)]">
          <div>
            <Image src={lockup} alt={`MAREX, ${brand.legalName}`} className="mb-10 h-auto w-64" sizes="256px" />
            <p className="mb-8 -mt-4 text-sm font-semibold uppercase tracking-[0.16em] text-gold-400">One desk. Complete maritime solutions.</p>
            <p className="display-soft max-w-sm text-2xl text-white">Port notices and company news, by email.</p>
            <div className="mt-6"><Newsletter dark /></div>
          </div>
          <nav aria-label="Footer">
            <p className="font-semibold text-white">Company</p>
            <ul className="mt-4 space-y-1 text-sm">{nav.map((n) => <li key={n.href}><Link href={n.href} className="inline-flex min-h-9 items-center hover:text-white">{n.label}</Link></li>)}
              <li><Link href="/faq" className="inline-flex min-h-9 items-center hover:text-white">Before you ask</Link></li></ul>
          </nav>
          <div>
            <p className="font-semibold text-white">Services</p>
            <ul className="mt-4 space-y-1 text-sm">{lines.map((l) => <li key={l.slug}><Link href={`/services/${l.slug}`} className="inline-flex min-h-9 items-center hover:text-white">{l.title}</Link></li>)}
              <li><Link href="/careers" className="inline-flex min-h-9 items-center hover:text-white">Crew application</Link></li></ul>
          </div>
          <div>
            <p className="font-semibold text-white">Base</p>
            <address className="mt-4 text-sm not-italic leading-relaxed">{site.address}</address>
            <ul className="mt-3 space-y-1 text-sm">
              {site.phone && <li><a href={site.phoneHref} className="inline-flex min-h-9 items-center hover:text-white">{site.phone}</a></li>}
              {site.whatsapp && <li><a href={site.whatsapp} target="_blank" rel="noopener" className="inline-flex min-h-9 items-center hover:text-white">WhatsApp</a></li>}
              {site.email && <li><a href={`mailto:${site.email}`} className="inline-flex min-h-9 items-center break-all hover:text-white">{site.email}</a></li>}
              {site.instagram && <li><a href={site.instagram} target="_blank" rel="noopener" className="inline-flex min-h-9 items-center hover:text-white">Instagram</a></li>}
              {site.linkedin && <li><a href={site.linkedin} target="_blank" rel="noopener" className="inline-flex min-h-9 items-center hover:text-white">LinkedIn</a></li>}
              {site.facebook && <li><a href={site.facebook} target="_blank" rel="noopener" className="inline-flex min-h-9 items-center hover:text-white">Facebook</a></li>}
            </ul>
          </div>
        </div>
        <p aria-hidden className="display select-none text-center text-[21vw] leading-[0.8] text-white/[0.04] lg:text-[18vw]">MAREX</p>
        <div className="flex flex-wrap items-center justify-between gap-4 py-6 pr-20 text-sm">
          <p>© 2026 {brand.legalName}</p>
          <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-white">Privacy notice</Link>
        </div>
      </div>
    </footer>
  );
}
