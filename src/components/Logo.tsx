// Temporary wordmark + compass mark. Replace with the approved logo file.
export function Logo({ light = true }: { light?: boolean }) {
  const c = light ? "#fff" : "#0a1a2f";
  return (
    <span className="inline-flex items-center gap-3">
      <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden>
        <circle cx="16" cy="16" r="14.5" stroke={c} strokeOpacity=".35" />
        <path d="M16 3l3.2 13L16 29l-3.2-13z" fill="#c9a24b" />
        <path d="M3 16l13-3.2L29 16l-13 3.2z" fill={c} fillOpacity=".5" />
      </svg>
      <span className="font-display text-[1.25rem] font-bold tracking-[0.2em]"  style={{ color: c, fontStretch: "125%" }}>MAREX</span>
    </span>
  );
}
