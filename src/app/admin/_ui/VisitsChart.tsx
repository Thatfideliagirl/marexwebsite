"use client";
import { useEffect, useRef, useState } from "react";

type Pt = { key: string; label: string; visitors: number; views: number };

// Visitors per day: one teal series, thin line over a soft area, crosshair + tooltip on hover.
export function VisitsChart({ data }: { data: Pt[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(760);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(wrap.current!); return () => ro.disconnect();
  }, []);
  const H = W < 520 ? 220 : 300, L = 36, R = 8, T = 12, B = 28;
  const max = Math.max(4, ...data.map((d) => d.visitors));
  const step = niceStep(max / 4), top = Math.ceil(max / step) * step;
  const x = (i: number) => L + (data.length < 2 ? 0 : (i * (W - L - R)) / (data.length - 1));
  const y = (v: number) => T + (H - T - B) * (1 - v / top);
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.visitors).toFixed(1)}`).join("");
  const area = `${line}L${x(data.length - 1)},${y(0)}L${x(0)},${y(0)}Z`;
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<SVGSVGElement>(null);
  const every = Math.ceil(data.length / Math.max(3, Math.floor(W / 110)));
  function move(e: React.PointerEvent) {
    const r = ref.current!.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    setHover(Math.max(0, Math.min(data.length - 1, Math.round(((px - L) / (W - L - R)) * (data.length - 1)))));
  }
  const h = hover != null ? data[hover] : null;
  return (
    <div ref={wrap} className="relative">
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full touch-none select-none" onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)} role="img" aria-label="Visitors per day">
        <defs><linearGradient id="va" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#06a4ab" stopOpacity=".22" /><stop offset="1" stopColor="#06a4ab" stopOpacity="0" /></linearGradient></defs>
        {Array.from({ length: top / step + 1 }, (_, i) => i * step).map((v) => (
          <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#e8edf2" strokeDasharray={v ? "3 4" : undefined} /><text x={L - 8} y={y(v) + 4} textAnchor="end" className="fill-[#7a8796] text-[11px]">{v}</text></g>
        ))}
        {data.map((d, i) => i % every === 0 && <text key={d.key} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : "middle"} className="fill-[#7a8796] text-[11px]">{d.label}</text>)}
        <path d={area} fill="url(#va)" />
        <path d={line} fill="none" stroke="#06a4ab" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {h && hover != null && (<g><line x1={x(hover)} x2={x(hover)} y1={T} y2={y(0)} stroke="#0b1626" strokeOpacity=".18" /><circle cx={x(hover)} cy={y(h.visitors)} r="5" fill="#06a4ab" stroke="#fff" strokeWidth="2" /></g>)}
      </svg>
      {h && hover != null && (
        <div className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl bg-navy-950 px-3.5 py-2.5 text-xs text-white shadow-lg" style={{ left: `${Math.min(88, Math.max(12, (x(hover) / W) * 100))}%` }}>
          <p className="font-semibold">{h.label}</p>
          <p className="mt-1 text-white/80"><span className="font-semibold text-white">{h.visitors}</span> visitors · {h.views} page views</p>
        </div>
      )}
    </div>
  );
}
function niceStep(raw: number) { const p = 10 ** Math.floor(Math.log10(Math.max(raw, 1))); const n = raw / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
