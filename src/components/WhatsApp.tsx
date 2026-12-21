"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Contact } from "@/lib/content";

const options = (base: string) => { const wa = (text: string) => `${base}?text=${encodeURIComponent(text)}`; return [
  { label: "Get a quote", sub: "Agency, crew or logistics", href: wa("Hello MAREX, I'd like a quote. Vessel: ___ Port: ___ Date: ___") },
  { label: "Port call or agency", sub: "A vessel is coming in", href: wa("Hello MAREX, I have a vessel calling at Port Harcourt and need agency support.") },
  { label: "Apply as crew", sub: "Seafarers and offshore staff", href: wa("Hello MAREX, I'm a seafarer and would like to apply. My rank is ___") },
  { label: "Ask a question", sub: "Anything else", href: wa("Hello MAREX, I have a question: ") },
]; };

export function WhatsApp({ contact: site }: { contact: Contact }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close); document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);
  if (!site.whatsapp) return null;
  const OPTIONS = options(site.whatsapp);
  return (
    <div ref={box} className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }} transition={{ duration: 0.22 }}
            className="w-[min(320px,calc(100vw-40px))] origin-bottom-right overflow-hidden rounded-2xl bg-paper text-ink shadow-2xl shadow-navy-950/40 ring-1 ring-ink/10" role="dialog" aria-label="Talk to MAREX">
            <div className="bg-brand px-5 py-4 text-white">
              <p className="display text-lg">Talk to MAREX</p>
              <p className="text-sm text-white/70">Pick a topic. We reply on WhatsApp.</p>
            </div>
            <ul className="p-2">
              {OPTIONS.map((o) => (
                <li key={o.label}><a href={o.href} target="_blank" rel="noopener" className="flex min-h-12 items-center justify-between rounded-xl px-3 py-2.5 transition-colors hover:bg-mist">
                  <span><span className="block font-semibold">{o.label}</span><span className="block text-sm text-slate">{o.sub}</span></span>
                  <span aria-hidden className="text-teal-700">→</span></a></li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-2 border-t border-ink/10 p-3">
              {site.phone && <a href={site.phoneHref} className="flex min-h-11 items-center justify-center rounded-xl bg-mist text-sm font-semibold">Call us</a>}
              {site.email && <a href={`mailto:${site.email}`} className="flex min-h-11 items-center justify-center rounded-xl bg-mist text-sm font-semibold">Email us</a>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close contact options" : "Talk to MAREX"}
        className="group flex h-14 items-center gap-2 rounded-full bg-[#25D366] pl-4 pr-5 font-semibold text-[#073b1d] shadow-lg shadow-navy-950/30 transition-transform duration-200 hover:scale-[1.03]">
        <svg viewBox="0 0 32 32" width="26" height="26" fill="currentColor" aria-hidden><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.6a10.6 10.6 0 0 1-5.4-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.6 10.6 0 1 1 16 26.6Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4a3.3 3.3 0 0 0-1 2.4 5.8 5.8 0 0 0 1.2 3.1 13.3 13.3 0 0 0 5.1 4.5c1.9.8 2.6.9 3.6.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.3.2-1.5l-.5-.3Z"/></svg>
        <span className="hidden sm:inline">{open ? "Close" : "Talk to us"}</span>
      </button>
    </div>
  );
}
