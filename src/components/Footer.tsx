import Link from "@/components/Link";
import { site, nav, lines } from "@/config/site";
import { Newsletter } from "./Newsletter";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-navy-950 text-fog">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="grid gap-12 py-16 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)_minmax(0,0.7fr)_minmax(0,1fr)]">
          <div>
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
            <p className="data mt-3">{site.coords.lat} {site.coords.lon}</p>
            {site.phone && <p className="mt-3 text-sm">{site.phone}</p>}
            {site.email && <p className="text-sm">{site.email}</p>}
          </div>
        </div>
        <p aria-hidden className="display select-none text-center text-[21vw] leading-[0.8] text-white/[0.04] lg:text-[18vw]">MAREX</p>
        <div className="flex flex-wrap items-center justify-between gap-4 py-6 text-sm">
          <p>© 2026 {site.legalName}</p>
          <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-white">Privacy notice</Link>
        </div>
      </div>
    </footer>
  );
}
