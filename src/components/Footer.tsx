import Link from "next/link";
import { site, nav, lines } from "@/config/site";
import { Newsletter } from "./Newsletter";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-navy-950 text-white/65">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="grid gap-12 border-b border-white/10 py-16 lg:grid-cols-[1.3fr_0.7fr_0.7fr_1fr]">
          <div>
            <p className="label text-gold-400">Dispatches</p>
            <p className="display-soft mt-4 max-w-sm text-2xl text-white">Port notices and company news, by email.</p>
            <div className="mt-6"><Newsletter dark /></div>
          </div>
          <div>
            <p className="label text-white/35">Navigate</p>
            <ul className="mt-5 space-y-3 text-sm">{nav.map((n) => <li key={n.href}><Link href={n.href} className="hover:text-white">{n.label}</Link></li>)}
              <li><Link href="/faq" className="hover:text-white">Before You Ask</Link></li></ul>
          </div>
          <div>
            <p className="label text-white/35">Services</p>
            <ul className="mt-5 space-y-3 text-sm">{lines.map((l) => <li key={l.slug}><Link href={`/services/${l.slug}`} className="hover:text-white">{l.title}</Link></li>)}
              <li><Link href="/careers" className="hover:text-white">Crew application</Link></li></ul>
          </div>
          <div>
            <p className="label text-white/35">Base</p>
            <address className="mt-5 text-sm not-italic leading-relaxed">{site.address}</address>
            {site.phone && <p className="mt-3 text-sm">{site.phone}</p>}
            {site.email && <p className="text-sm">{site.email}</p>}
          </div>
        </div>
        <p aria-hidden className="display select-none pt-10 text-center text-[22vw] leading-[0.78] text-white/[0.04] lg:text-[19vw]">MAREX</p>
        <div className="flex flex-wrap items-center justify-between gap-4 py-6 text-xs text-white/35">
          <p>© 2026 {site.legalName}</p>
          <p className="label"><Link href="/privacy" className="hover:text-white">Privacy</Link> · {site.coords.lat} {site.coords.lon}</p>
        </div>
      </div>
    </footer>
  );
}
