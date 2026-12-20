// Deterministic "bathymetric" contour lines, drawn as SVG paths. Server-rendered, zero JS.
function ring(k: number, cx: number, cy: number, r: number) {
  const pts: string[] = [];
  const N = 140;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const wob =
      1 +
      0.07 * Math.sin(a * 3 + k * 0.7) +
      0.045 * Math.sin(a * 5 - k * 0.45) +
      0.025 * Math.sin(a * 9 + k * 1.3);
    const x = cx + Math.cos(a) * r * wob * 1.35;
    const y = cy + Math.sin(a) * r * wob * 0.82;
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join("") + "Z";
}

export function Contours({ className = "", rings = 22, stroke = "currentColor" }: { className?: string; rings?: number; stroke?: string }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden className={className}>
      <g fill="none" stroke={stroke} strokeWidth="1">
        {Array.from({ length: rings }, (_, k) => (
          <path key={k} d={ring(k, 1120, 430, 40 + k * 34)} opacity={0.9 - k * 0.03} />
        ))}
        {Array.from({ length: Math.floor(rings / 2) }, (_, k) => (
          <path key={`b${k}`} d={ring(k + 40, 180, 780, 30 + k * 40)} opacity={0.5 - k * 0.03} />
        ))}
      </g>
    </svg>
  );
}
