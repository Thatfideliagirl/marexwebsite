"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { motion, type MotionValue } from "framer-motion";

const subscribe = (cb: () => void) => { const mo = new MutationObserver(cb); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); return () => mo.disconnect(); };
const getTheme = () => (document.documentElement.dataset.theme === "night" ? "night" : "day");

// Day and night clips of the same shot. The active clip loads first; once it plays, the other
// preloads quietly, so switching day/night is an instant crossfade at the same moment in the clip.
// Phones get a portrait crop centred on the ship (small and sharp); desktops 1080p, data-saver 720p. object-cover crops, never stretches.
export function HeroVideo({ scale }: { scale?: MotionValue<number> }) {
  const theme = useSyncExternalStore(subscribe, getTheme, () => "day");
  const box = useRef<HTMLDivElement>(null);
  const prev = useRef<string | null>(null);

  useEffect(() => {
    const get = (t: string) => box.current?.querySelector<HTMLVideoElement>(`video[data-t="${t}"]`) ?? null;
    const v = get(theme); const other = get(theme === "day" ? "night" : "day");
    if (!v) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const phone = innerWidth < 768;
    const q = phone ? "m" : conn?.saveData || /(^|-)2g|3g/.test(conn?.effectiveType ?? "") ? "720" : "1080";
    const load = (el: HTMLVideoElement, t: string) => { if (!el.getAttribute("src")) { el.src = `/media/hero-${t}-${q}.mp4`; el.load(); } };
    load(v, theme);
    // continue from the same moment when switching, so it never looks like a restart or a pause
    if (prev.current && prev.current !== theme && other && other.currentTime > 0) {
      const t = other.currentTime;
      const seek = () => { try { v.currentTime = t % (v.duration || 16); } catch {} };
      if (v.readyState >= 1) seek(); else v.addEventListener("loadedmetadata", seek, { once: true });
    }
    prev.current = theme;
    let alive = true;
    const play = () => { if (!reduce && alive) v.play().catch(() => {}); };
    play();
    // keep the outgoing clip running until the crossfade finishes, then pause it
    const stop = setTimeout(() => other?.pause(), 1100);
    const warm = () => { if (other) { other.preload = "auto"; load(other, theme === "day" ? "night" : "day"); } };
    // warm the other clip only on desktop, after the page has settled, so it never competes with images
    const warmT = phone ? 0 : setTimeout(warm, 7000);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) play(); else v.pause(); });
    io.observe(v);
    return () => { alive = false; clearTimeout(stop); clearTimeout(warmT); io.disconnect(); };
  }, [theme]);

  return (
    <motion.div ref={box} aria-hidden style={scale ? { scale } : undefined} className="hero-poster absolute inset-0 -z-10 bg-navy-950">
      {(["day", "night"] as const).map((t) => (
        <video key={t} data-t={t} muted loop playsInline preload="none"
          className={`absolute inset-0 h-full w-full object-cover object-[60%_50%] transition-opacity duration-1000 ${theme === t ? "opacity-100" : "opacity-0"}`} />
      ))}
    </motion.div>
  );
}
