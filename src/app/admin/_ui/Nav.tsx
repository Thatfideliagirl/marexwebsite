"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Icon, type IconName } from "./icons";

export type NavItem = { href: string; label: string; icon: IconName; badge?: number };

function Links({ items, onPick }: { items: NavItem[]; onPick?: () => void }) {
  const path = usePathname();
  return (
    <ul className="space-y-0.5">
      {items.map((n) => {
        const on = n.href === "/admin" ? path === "/admin" : path.startsWith(n.href);
        return (
          <li key={n.href}>
            <Link href={n.href} data-tour={n.href} onClick={onPick} aria-current={on ? "page" : undefined}
              className={`relative flex h-11 items-center gap-3 rounded-xl px-3 text-[0.92rem] font-medium transition-colors ${on ? "bg-white/[0.09] text-white" : "text-white/65 hover:bg-white/[0.05] hover:text-white"}`}>
              {on && <span className="absolute inset-y-2.5 left-0 w-[3px] rounded-full bg-gold-400" aria-hidden />}
              <Icon name={n.icon} className={`size-[19px] ${on ? "text-gold-400" : ""}`} />
              <span className="flex-1">{n.label}</span>
              {!!n.badge && <span className="min-w-6 rounded-full bg-gold-400 px-1.5 text-center text-[0.72rem] font-bold leading-5 text-navy-950">{n.badge}</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// Sidebar on desktop; a top bar with a slide-in drawer on phones.
export function Nav({ main, manage, brand, footer }: { main: NavItem[]; manage: NavItem[]; brand: ReactNode; footer: ReactNode }) {
  const [open, setOpen] = useState(false);
  const body = (pick?: () => void) => (
    <>
      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
        <Links items={main} onPick={pick} />
        <p className="mb-2 mt-7 px-3 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-white/35">Website</p>
        <Links items={manage} onPick={pick} />
      </nav>
      {footer}
    </>
  );
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col bg-brand lg:flex">
        <div className="flex h-[76px] items-center px-6">{brand}</div>
        {body()}
      </aside>
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between bg-brand px-4 lg:hidden">
        {brand}
        <button onClick={() => setOpen(true)} className="grid size-11 place-items-center rounded-xl text-white hover:bg-white/10" aria-label="Open menu"><Icon name="menu" /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal>
          <button className="absolute inset-0 bg-navy-950/50 backdrop-blur-[2px]" onClick={() => setOpen(false)} aria-label="Close menu" />
          <aside className="absolute inset-y-0 left-0 flex w-[84%] max-w-[300px] flex-col bg-brand shadow-2xl">
            <div className="flex h-16 items-center justify-between px-4">{brand}<button onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-xl text-white hover:bg-white/10" aria-label="Close menu"><Icon name="close" /></button></div>
            {body(() => setOpen(false))}
          </aside>
        </div>
      )}
    </>
  );
}
