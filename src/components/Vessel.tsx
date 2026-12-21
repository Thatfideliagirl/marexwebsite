// Hand-drawn vessel silhouettes (side elevation). Waterline at y=58 in a 240x64 box.
type Kind = "osv" | "crew" | "tug" | "barge";
export function Vessel({ kind, className = "", lights = false }: { kind: Kind; className?: string; lights?: boolean }) {
  return (
    <svg viewBox="0 0 240 64" className={className} aria-hidden fill="currentColor">
      {kind === "osv" && (<>
        <path d="M4 44H178V35H226L236 44L228 58H16Z" />
        <path d="M172 35V20H222V35Z" />
        <rect x="164" y="23" width="7" height="12" />
        <path d="M196 20V4h2v16z" /><path d="M188 9h18v1.6h-18z" />
        <path d="M20 44V38h120v6z" opacity=".55" />
        <rect x="176" y="24" width="42" height="3.4" fill="var(--win, #0a1a2f)" />
        {lights && (<><circle className="blink" cx="197" cy="4" r="1.8" fill="#fff" /><circle cx="222" cy="28" r="1.4" fill="#e0b85c" /><circle cx="10" cy="44" r="1.3" fill="#e0b85c" /></>)}
      </>)}
      {kind === "crew" && (<>
        <path d="M8 46H214L236 38L226 56H22Z" />
        <path d="M108 46L118 28H196L214 46Z" />
        <path d="M124 33h62v4h-64z" fill="var(--win, #0a1a2f)" />
        <path d="M150 28V16h2v12z" />
      </>)}
      {kind === "tug" && (<>
        <path d="M30 44H200L216 34L206 58H44Z" />
        <path d="M86 44V31H176V44Z" /><path d="M110 31V15H160V31Z" />
        <rect x="114" y="19" width="42" height="4" fill="var(--win, #0a1a2f)" />
        <rect x="94" y="22" width="9" height="9" />
        <path d="M134 15V3h2v12z" />
        <circle cx="214" cy="46" r="5" opacity=".7" /><circle cx="36" cy="50" r="5" opacity=".7" />
      </>)}
      {kind === "barge" && (<>
        <path d="M4 44H236L232 58H8Z" />
        <rect x="24" y="30" width="44" height="14" /><rect x="72" y="30" width="44" height="14" opacity=".8" />
        <rect x="120" y="22" width="60" height="22" /><rect x="184" y="34" width="34" height="10" opacity=".8" />
      </>)}
    </svg>
  );
}
