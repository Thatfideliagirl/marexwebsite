"use client";
import { useEffect, useRef, useState } from "react";

const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ-/ ";
const W = 18;
const pad = (s: string) => s.toUpperCase().padEnd(W, " ").slice(0, W);
const ROWS = [
  ["VESSEL CLEARANCE", "AGY"], ["CREW CHANGE", "CRW"], ["SHIP CHANDLERY", "LOG"], ["PORT CALL COORD", "AGY"],
  ["OFFICER RECRUIT", "CRW"], ["SPARES DELIVERY", "LOG"], ["VESSEL HUSBANDRY", "AGY"], ["OFFSHORE MANPOWER", "CRW"],
  ["PROJECT CARGO", "LOG"], ["CARGO DOCUMENTS", "AGY"], ["CERT VERIFICATION", "CRW"], ["MARINE EQUIPMENT", "LOG"],
];

function useFlap(target: string, active: boolean) {
  const [txt, setTxt] = useState(target);
  const prev = useRef(target);
  useEffect(() => {
    if (!active || prev.current === target) { setTxt(target); prev.current = target; return; }
    let tick = 0; const from = prev.current; prev.current = target;
    const id = setInterval(() => {
      tick++;
      const out = target.split("").map((c, i) => {
        const settle = 4 + i * 0.9;
        if (tick >= settle || (c === from[i] && tick > 1)) return c;
        return CH[(Math.random() * CH.length) | 0];
      }).join("");
      setTxt(out);
      if (tick > 4 + W) { setTxt(target); clearInterval(id); }
    }, 42);
    return () => clearInterval(id);
  }, [target, active]);
  return txt;
}

function Row({ text, code, active }: { text: string; code: string; active: boolean }) {
  const t = useFlap(pad(text), active);
  return (
    <div className="flex items-center gap-3 sm:gap-5">
      <div className="flex gap-[2px]">
        {t.split("").map((c, i) => (
          <span key={i} className="relative grid h-7 w-[0.95rem] place-items-center rounded-[2px] bg-navy-800 font-mono text-[0.8rem] font-medium text-white shadow-[inset_0_-1px_0_rgba(0,0,0,.4)] sm:h-10 sm:w-[1.55rem] sm:text-[1.15rem]">
            {c}<span className="absolute inset-x-0 top-1/2 h-px bg-navy-950/70" />
          </span>
        ))}
      </div>
      <span className="label hidden text-teal-400 md:inline">{code}</span>
      <span className="label hidden text-gold-400 lg:inline">On request</span>
    </div>
  );
}

export function SplitFlap() {
  const [k, setK] = useState(0);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!inView || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setK((v) => v + 1), 2600);
    return () => clearInterval(id);
  }, [inView]);
  // each tick advances one row, so the board ripples rather than flipping all at once
  const rows = [0, 1, 2, 3].map((r) => ROWS[(r + 4 * Math.floor((k + 3 - r) / 4)) % ROWS.length]);
  return (
    <div ref={ref} className="space-y-[3px] sm:space-y-1">
      {rows.map(([t, c], i) => <Row key={i} text={t} code={c} active={inView} />)}
    </div>
  );
}
