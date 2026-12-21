"use client";
import Link from "@/components/Link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { nav } from "@/config/site";
import type { Contact } from "@/lib/content";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const active = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

export function Header({ contact }: { contact: Contact }) {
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
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${(solid || path === "/quote") && !open ? "bg-brand/95 shadow-[0_1px_0_rgba(255,255,255,.08)] backdrop-blur-md" : ""}`}>
      {contact.announcement && !open && (
        <div className="bg-gold-400 px-5 py-2 text-center text-[0.85rem] font-semibold text-navy-950">
          {contact.announcementLink ? <Link href={contact.announcementLink} className="underline-offset-4 hover:underline">{contact.announcement} <span aria-hidden>→</span></Link> : contact.announcement}
        </div>
      )}
      <div className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between gap-6 px-5 lg:px-10">
        <Link href="/" aria-label="MAREX home" onClick={() => setOpen(false)} className="relative z-10"><Logo /></Link>
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary">
          {nav.map((n) => {
            const on = active(path, n.href);
            return (
              <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined}
                className={`relative rounded-full px-4 py-2.5 text-[.92rem] font-semibold transition-colors ${on ? "bg-white/12 text-white" : "text-white/75 hover:bg-white/8 hover:text-white"}`}>
                {n.label}
                {on && <motion.span layoutId="navdot" className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold-400" />}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link href="/quote" className="btn btn-gold !hidden !min-h-11 !px-5 sm:!inline-flex">Request a quote</Link>
          <button className="relative z-10 grid h-11 w-11 place-items-center text-white xl:hidden" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>
            <span className="block w-6 space-y-[6px]">
              <span className={`block h-0.5 rounded bg-white transition duration-300 ${open ? "translate-y-[8px] rotate-45" : ""}`} />
              <span className={`block h-0.5 rounded bg-white transition duration-300 ${open ? "opacity-0" : ""}`} />
              <span className={`block h-0.5 rounded bg-white transition duration-300 ${open ? "-translate-y-[8px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 -z-10 flex flex-col overflow-y-auto bg-brand px-6 pb-8 pt-24 xl:hidden" aria-label="Mobile">
            {nav.map((n, i) => (
              <motion.div key={n.href} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.04, duration: 0.3 }}>
                <Link href={n.href} onClick={() => setOpen(false)} className={`flex items-baseline justify-between border-b border-white/10 py-3.5 ${active(path, n.href) ? "text-gold-400" : "text-white"}`}>
                  <span className="display text-[1.9rem]">{n.label}</span>
                  <span className="text-sm text-fog">{n.hint}</span>
                </Link>
              </motion.div>
            ))}
            <Link href="/quote" onClick={() => setOpen(false)} className="btn btn-gold mt-8 w-full">Request a quote</Link>
            {contact.phone && <a href={contact.phoneHref} className="btn btn-ghost mt-3 w-full">Call {contact.phone}</a>}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
