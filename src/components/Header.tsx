"use client";
import Link from "@/components/Link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { nav, site } from "@/config/site";
import { Logo } from "./Logo";

export function Header() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 40);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${(solid || path === "/quote") && !open ? "bg-navy-950 shadow-[0_1px_0_rgba(255,255,255,.06)]" : ""}`}>
      <div className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between px-6 lg:px-10">
        <Link href="/" aria-label="MAREX home" onClick={() => setOpen(false)} className="relative z-10"><Logo /></Link>
        <nav className="hidden items-center gap-9 lg:flex" aria-label="Primary">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={path.startsWith(n.href) ? "page" : undefined} className={`label group relative py-3 transition-colors ${path.startsWith(n.href) ? "text-white" : "text-fog hover:text-white"}`}>
              {n.label}
              <span className={`absolute -bottom-0.5 left-0 h-px bg-gold-400 transition-all duration-500 ${path.startsWith(n.href) ? "w-full" : "w-0 group-hover:w-full"}`} />
            </Link>
          ))}
          <Link href="/quote" className="btn btn-gold !min-h-11 !px-5">Request a quote</Link>
        </nav>
        <button className="relative z-10 -mr-2 p-2 text-white lg:hidden" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>
          <span className="block w-7 space-y-[7px]">
            <span className={`block h-px bg-white transition duration-300 ${open ? "translate-y-[8px] rotate-45" : ""}`} />
            <span className={`block h-px bg-white transition duration-300 ${open ? "opacity-0" : ""}`} />
            <span className={`block h-px bg-white transition duration-300 ${open ? "-translate-y-[8px] -rotate-45" : ""}`} />
          </span>
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.35, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 flex flex-col bg-navy-950 px-6 pb-10 pt-28 lg:hidden" aria-label="Mobile">
            {nav.map((n, i) => (
              <motion.div key={n.href} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.04, duration: 0.3 }}>
                <Link href={n.href} onClick={() => setOpen(false)} className="block border-b border-white/10 py-4">
                  <span className="display block text-[2rem] text-white">{n.label}</span>
                  <span className="mt-1 block text-sm text-fog">{n.hint}</span>
                </Link>
              </motion.div>
            ))}
            <Link href="/quote" onClick={() => setOpen(false)} className="btn btn-gold mt-auto w-full">Request a quote</Link>
            <p className="data mt-6 text-center text-fog">{site.coords.lat} {site.coords.lon}</p>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
