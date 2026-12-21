import type { ReactNode } from "react";

// Small building blocks shared by every admin page.

export function PageHead({ kicker, title, sub, actions }: { kicker?: string; title: string; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {kicker && <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">{kicker}</p>}
        <h1 className="mt-1.5 text-[1.75rem] font-semibold leading-tight text-ink sm:text-[2rem]">{title}</h1>
        {sub && <p className="mt-1.5 max-w-2xl text-[0.95rem] text-slate">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

const tones = {
  new: "bg-teal-500/12 text-teal-700 ring-teal-500/25",
  gold: "bg-[#fbf1d9] text-[#8a5f00] ring-[#e0b85c]/40",
  good: "bg-[#e8f6ee] text-[#1f7a45] ring-[#1f7a45]/20",
  muted: "bg-[#eef1f5] text-[#516070] ring-[#c7d0da]/60",
  bad: "bg-[#fdeceb] text-[#b42318] ring-[#b42318]/20",
  navy: "bg-brand text-white ring-brand",
};
export type Tone = keyof typeof tones;
export function Pill({ tone = "muted", children, dot = true }: { tone?: Tone; children: ReactNode; dot?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${tones[tone]}`}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}{children}
    </span>
  );
}

export const STATUS: Record<string, { label: string; tone: Tone }> = {
  new: { label: "New", tone: "new" }, in_progress: { label: "In progress", tone: "gold" }, answered: { label: "Answered", tone: "good" },
  closed: { label: "Closed", tone: "muted" }, spam: { label: "Spam", tone: "bad" },
  shortlisted: { label: "Shortlisted", tone: "good" }, contacted: { label: "Contacted", tone: "gold" }, not_suitable: { label: "Not suitable", tone: "muted" },
};
export const SERVICE: Record<string, string> = { agency: "Shipping agency", manning: "Manning", logistics: "Marine logistics", general: "General" };

export function Card({ title, action, children, className = "", pad = true }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={`card ${className}`}>
      {title && <div className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-6"><h2 className="text-[1.02rem] font-semibold">{title}</h2>{action}</div>}
      <div className={pad ? "p-5 sm:p-6" : ""}>{children}</div>
    </section>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="grid place-items-center px-6 py-16 text-center">
      <svg viewBox="0 0 64 40" className="mb-4 h-10 w-16 text-[#c5d0db]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M4 30c6 0 6-4 12-4s6 4 12 4 6-4 12-4 6 4 12 4 6-4 8-4" strokeLinecap="round" /><path d="M22 24V12h14l6 6v6M30 12V6" strokeLinejoin="round" /></svg>
      <p className="font-semibold">{title}</p>
      {children && <p className="mt-1 max-w-sm text-sm text-slate">{children}</p>}
    </div>
  );
}

export function initials(name: string) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase(); }
export function Avatar({ name, size = 36, tone = 0 }: { name: string; size?: number; tone?: number }) {
  const bg = ["#062343", "#0b6474", "#8a5f00", "#1a3b66"][tone % 4];
  return <span className="inline-grid shrink-0 place-items-center rounded-full font-display text-[0.78rem] font-semibold text-white" style={{ width: size, height: size, background: bg }} aria-hidden>{initials(name)}</span>;
}

// Server pages render per request, so reading the clock here is safe.
export const clock = () => Date.now();

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
export function ago(d: string | number | Date, now = Date.now()) {
  const s = (+new Date(d) - now) / 1000, a = Math.abs(s);
  if (a < 60) return "just now";
  if (a < 3600) return rtf.format(Math.round(s / 60), "minute");
  if (a < 86400) return rtf.format(Math.round(s / 3600), "hour");
  if (a < 86400 * 7) return rtf.format(Math.round(s / 86400), "day");
  return fmtDate(d);
}
export const fmtDate = (d: string | number | Date, withYear = false) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), timeZone: "Africa/Lagos" });
export const fmtTime = (d: string | number | Date) => new Date(d).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });
export const fmtNum = (n: number) => n.toLocaleString("en-GB");

export function Toggle({ name, on }: { name: string; on: boolean }) {
  return (
    <span className="relative inline-flex shrink-0">
      <input type="checkbox" name={name} defaultChecked={on} className="peer sr-only" />
      <span className="h-6 w-11 rounded-full bg-[#d6dee7] transition peer-checked:bg-teal-500 peer-focus-visible:ring-2 peer-focus-visible:ring-teal-500 peer-focus-visible:ring-offset-2" />
      <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
    </span>
  );
}
