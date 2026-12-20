"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { nav } from "@/config/site";
import { Logo } from "./Logo";

export function Header() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 40);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${solid || open ? "bg-navy-950/92 backdrop-blur-md border-b border-white/10" : "bg-transparent"}`}>
      <div className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between px-6 lg:px-10">
        <Link href="/" aria-label="MAREX home" onClick={() => setOpen(false)}><Logo /></Link>
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="label text-white/70 transition-colors hover:text-white">{n.label}</Link>
          ))}
          <Link href="/#hail" className="label rounded-full bg-gold-400 px-5 py-2.5 font-medium text-navy-950 transition hover:bg-white">Request a Quote</Link>
        </nav>
        <button className="lg:hidden text-white p-2 -mr-2" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>
          <span className="block w-6 space-y-[6px]">
            <span className={`block h-px bg-white transition ${open ? "translate-y-[7px] rotate-45" : ""}`} />
            <span className={`block h-px bg-white transition ${open ? "opacity-0" : ""}`} />
            <span className={`block h-px bg-white transition ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
          </span>
        </button>
      </div>
      {open && (
        <nav className="lg:hidden border-t border-white/10 bg-navy-950 px-6 pb-8 pt-4" aria-label="Mobile">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block border-b border-white/10 py-4 font-display text-2xl text-white">{n.label}</Link>
          ))}
          <Link href="/#hail" onClick={() => setOpen(false)} className="label mt-6 block rounded-full bg-gold-400 px-5 py-4 text-center font-medium text-navy-950">Request a Quote</Link>
        </nav>
      )}
    </header>
  );
}
