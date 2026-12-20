import Link from "next/link";
import { site, nav } from "@/config/site";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-navy-950 text-white/70">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-6 py-16 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-10">
        <div>
          <Logo />
          <p className="mt-6 max-w-sm text-sm leading-relaxed">{site.legalName}. Shipping agency, manning and marine logistics.</p>
        </div>
        <div>
          <p className="label text-white/40">Navigate</p>
          <ul className="mt-5 space-y-3 text-sm">
            {nav.map((n) => (<li key={n.href}><Link href={n.href} className="hover:text-white">{n.label}</Link></li>))}
          </ul>
        </div>
        <div>
          <p className="label text-white/40">Base</p>
          <address className="mt-5 text-sm not-italic leading-relaxed">{site.address}</address>
          <p className="label mt-4 text-white/40">{site.coords.lat} · {site.coords.lon}</p>
          {site.phone && <p className="mt-4 text-sm">{site.phone}</p>}
          {site.email && <p className="text-sm">{site.email}</p>}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-white/40 lg:px-10">
          <p>© 2026 {site.legalName}. All rights reserved.</p>
          <p className="label">Privacy · Cookies</p>
        </div>
      </div>
    </footer>
  );
}
