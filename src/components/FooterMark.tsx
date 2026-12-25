"use client";
import { useRef } from "react";

// The big MAREX letters in the footer: a soft gold-and-teal light follows the cursor and
// reveals colour inside the letters. On touch screens the light drifts across by itself.
export function FooterMark() {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    ref.current!.style.setProperty("--mx", `${e.clientX - r.left}px`);
    ref.current!.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <div ref={ref} onPointerMove={move} aria-hidden className="footer-mark relative select-none">
      <p className="display text-center text-[21vw] leading-[0.8] text-white/[0.05] lg:text-[18vw]">MAREX</p>
      <p className="footer-mark-glow display absolute inset-0 text-center text-[21vw] leading-[0.8] lg:text-[18vw]">MAREX</p>
    </div>
  );
}
