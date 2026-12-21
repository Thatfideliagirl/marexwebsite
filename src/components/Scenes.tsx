"use client";
import { useEffect } from "react";

// Watches homepage sections marked data-scene and fades one fixed backdrop to their colour,
// so moving from one section to the next feels like one continuous surface.
export function Scenes() {
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
    const root = document.documentElement;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) root.style.setProperty("--scene", e.target.getAttribute("data-scene"));
    }, { rootMargin: "-78% 0px -21% 0px" });
    els.forEach((el) => io.observe(el));
    return () => { io.disconnect(); root.style.removeProperty("--scene"); };
  }, []);
  return <div aria-hidden className="scene-bg" />;
}
