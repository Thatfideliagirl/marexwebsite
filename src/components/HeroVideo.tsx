"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => { const mo = new MutationObserver(cb); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); return () => mo.disconnect(); };
const getTheme = () => (document.documentElement.dataset.theme === "night" ? "night" : "day");

// Day and night clips of the same shot. Only the active theme's clip is downloaded;
// the other loads when the visitor switches. Phones and slow connections get the 720p file.
// The poster frame shows instantly, so there is never a blank hero while the video buffers.
export function HeroVideo() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => "day");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const get = (t: string) => box.current?.querySelector<HTMLVideoElement>(`video[data-t="${t}"]`);
    const v = get(theme); if (!v) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const small = innerWidth < 1024 || conn?.saveData || /(^|-)2g|3g/.test(conn?.effectiveType ?? "");
    if (!v.getAttribute("src")) v.src = `/media/hero-${theme}-${small ? 720 : 1080}.mp4`;
    if (!reduce) v.play().catch(() => {});
    const other = get(theme === "day" ? "night" : "day");
    other?.pause();
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !reduce) v.play().catch(() => {}); else v.pause(); });
    io.observe(v);
    return () => io.disconnect();
  }, [theme]);

  return (
    <div ref={box} aria-hidden className="absolute inset-0 -z-10 bg-navy-950">
      {(["day", "night"] as const).map((t) => (
        <video key={t} data-t={t} muted loop playsInline preload="none" poster={`/media/hero-${t}.jpg`}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${theme === t ? "opacity-100" : "opacity-0"}`} />
      ))}
    </div>
  );
}
