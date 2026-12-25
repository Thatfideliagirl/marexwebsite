// Small line icons for contact details and lists.
const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const paths: Record<string, React.ReactNode> = {
  phone: <path {...P} d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  chat: <path {...P} d="M4 20l1.4-4.2A8 8 0 1 1 8.6 19L4 20Z" />,
  mail: <><rect {...P} x="3" y="5" width="18" height="14" rx="2" /><path {...P} d="m3 7 9 6 9-6" /></>,
  pin: <><path {...P} d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" /><circle {...P} cx="12" cy="9.5" r="2.5" /></>,
  insta: <><rect {...P} x="3.5" y="3.5" width="17" height="17" rx="5" /><circle {...P} cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" /></>,
  clock: <><circle {...P} cx="12" cy="12" r="9" /><path {...P} d="M12 7v5l3 2" /></>,
  check: <path {...P} strokeWidth={2.2} d="M5 12.5l4.5 4.5L19 7.5" />,
  arrow: <path {...P} d="M5 12h14m-6-6 6 6-6 6" />,
  shield: <path {...P} d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3Z" />,
  doc: <><path {...P} d="M7 3h7l5 5v13H7z" /><path {...P} d="M14 3v5h5M10 13h6M10 17h6" /></>,
  user: <><circle {...P} cx="12" cy="8" r="4" /><path {...P} d="M4 21a8 8 0 0 1 16 0" /></>,
};
export function Icon({ name, className = "h-5 w-5" }: { name: keyof typeof paths | string; className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden>{paths[name]}</svg>;
}
