"use client";
import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => { const mo = new MutationObserver(cb); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); return () => mo.disconnect(); };

// Day / night switch. Saves the choice; the ocean and the page surfaces follow <html data-theme>.
export function ThemeToggle({ className = "" }: { className?: string }) {
  const night = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === "night", () => false);
  const flip = () => {
    const n = !night;
    document.documentElement.dataset.theme = n ? "night" : "day";
    try { localStorage.setItem("marex-theme", n ? "night" : "day"); } catch {}
  };
  return (
    <button type="button" onClick={flip} aria-label={night ? "Switch to day view" : "Switch to night view"} title={night ? "Day view" : "Night view"}
      className={`relative grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white transition-colors hover:border-white hover:bg-white/10 ${className}`}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden
        className={`absolute transition-all duration-300 ${night ? "scale-50 opacity-0" : "scale-100 opacity-100"}`}>
        <circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
      </svg>
      <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden
        className={`absolute transition-all duration-300 ${night ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}>
        <path d="M20.3 14.6A8.5 8.5 0 0 1 9.4 3.7a8.5 8.5 0 1 0 10.9 10.9Z" />
      </svg>
    </button>
  );
}
