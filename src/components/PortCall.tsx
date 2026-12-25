"use client";
import { useEffect, useRef } from "react";
import Link from "@/components/Link";

// "How it works" as one port call: a single vessel sails in, is cleared, takes on crew,
// has stores lowered onto her deck, and sails. Everything is driven by scroll position.
const STEPS = [
  { svc: "Arriving", title: "She's on her way to Port Harcourt.", text: "You send us the vessel, the dates and what she needs. From here, one team handles everything." },
  { svc: "Shipping agency", title: "Cleared before she's alongside.", text: "Arrival papers filed, clearance settled with the port and the authorities, berth booked." },
  { svc: "Manning", title: "Fresh crew. Papers checked.", text: "Certified seafarers join and relieved crew go home. Every certificate is verified before anyone walks up the gangway." },
  { svc: "Marine logistics", title: "Spares and stores, landed on deck.", text: "Collected, cleared and lifted aboard, so nothing holds up her sailing." },
  { svc: "One desk", title: "Sailed. One team did all of it.", text: "Agency, crew and logistics from one desk in Port Harcourt, with one person to call from arrival to sailing." },
];
const TICKS = ["Arrival notice", "Port clearance", "Customs & immigration", "Berth booked"];
const RAIL = ["Arrive", "Clear", "Crew", "Supply", "Sail"];
const B = [0, 0.16, 0.36, 0.54, 0.76, 1];
const SHIP_R = 576 / 1800, BOX_R = 748 / 700;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

export function PortCall() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const story = root.current!;
    const q = <T extends Element = HTMLElement>(s: string) => story.querySelector(s) as unknown as T;
    const qa = (s: string) => [...story.querySelectorAll<HTMLElement>(s)];
    const stage = q(".pc-stage"), ship = q(".pc-ship"), box = q(".pc-box"), sea = q(".pc-sea"), wake = q(".pc-wake");
    const stamp = q(".pc-stamp"), pin = q(".pc-pin"), crewN = q(".pc-crewn"), lb = q(".pc-bar i"), lt = q(".pc-lift"), wire = q(".pc-wire");
    const steps = qa(".pc-step"), ticks = qa(".pc-ticks li"), rail = qa(".pc-rail .s"), lines = qa(".pc-rail .ln i");
    let W = 0, H = 0, mobile = false, p = 0, target = 0, raf = 0;

    const render = () => {
      const sw = mobile ? W : Math.min(W * 0.66, H * 1.25);
      const sb = H * (mobile ? 0.3 : 0.17);
      const cx = W * (-0.6 + 1.1 * ease(seg(p, 0, 0.15)) + 1.2 * ease(seg(p, 0.82, 1)));
      ship.style.width = sw + "px";
      ship.style.transform = `translate3d(${cx - sw / 2}px,${-sb}px,0)`;
      sea.style.height = sb + sw * SHIP_R * 0.06 + "px";
      wake.style.opacity = String(Math.max(seg(p, 0.01, 0.05) * (1 - seg(p, 0.12, 0.16)), seg(p, 0.8, 0.84)));
      stamp.classList.toggle("on", p > 0.29);
      ticks.forEach((li, n) => li.classList.toggle("ok", p > 0.19 + n * 0.025));
      pin.classList.toggle("on", p > 0.38);
      crewN.textContent = String(Math.round(6 * seg(p, 0.39, 0.5)));
      const d = seg(p, 0.56, 0.7), bw = sw * 0.17;
      const deck = sb + sw * SHIP_R * 0.225 - 2;
      box.style.width = bw + "px";
      box.style.transform = `translate3d(${cx - sw / 2 + sw * (mobile ? 0.3 : 0.3) - bw / 2}px,${-(deck + (1 - ease(d)) * H)}px,0) rotate(${Math.sin(d * 9) * (1 - d) * 3}deg)`;
      box.style.opacity = p < 0.55 ? "0" : "1";
      wire.style.opacity = String(1 - seg(p, 0.698, 0.71));
      lb.style.width = d * 100 + "%";
      lt.textContent = d < 1 ? "Lifting aboard…" : "✓ Landed on deck";
      const i = Math.max(0, B.findIndex((_, n) => p < B[n + 1]));
      steps.forEach((el, n) => el.classList.toggle("on", n === i));
      rail.forEach((el, n) => { el.classList.toggle("on", n === i); el.classList.toggle("done", n < i); });
      lines.forEach((el, n) => (el.style.transform = `scaleX(${seg(p, B[n], B[n + 1])})`));
    };
    const size = () => { W = stage.clientWidth; H = stage.clientHeight; mobile = W < 760; render(); };
    const read = () => { const r = story.getBoundingClientRect(); target = clamp(-r.top / (r.height - innerHeight)); };
    const loop = () => { const n = p + (target - p) * 0.12; if (Math.abs(n - p) > 0.0002) { p = n; render(); } raf = requestAnimationFrame(loop); };
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", size);
    size(); read(); p = target; render(); loop();
    return () => { removeEventListener("scroll", read); removeEventListener("resize", size); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={root} data-scene="var(--color-paper)" className="pc" aria-label="How it works: one port call">
      <div className="pc-stage">
        <div className="pc-sea"><div className="pc-ripples" /></div>
        <div className="pc-ship">
          <div className="pc-bob">
            <div className="pc-wake" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="pc-hull" src="/story/ship.webp" alt="Offshore supply vessel" width={1800} height={576} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="pc-refl" src="/story/ship.webp" alt="" width={1800} height={576} />
            <span className="pc-lt mast" style={{ left: "76.4%", top: "1.5%" }} />
            <span className="pc-lt win" style={{ left: "70.2%", top: "35.4%", width: "18.5%", height: "4.2%" }} />
            <span className="pc-lt win" style={{ left: "76.5%", top: "49.5%", width: "12%", height: "2.4%" }} />
            <span className="pc-stamp">CLEARED</span>
            <div className="pc-pin">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="chip"><img src="/story/crew.webp" alt="" /><span><b className="pc-crewn">0</b> crew joined</span></span>
              <span className="stem" /><span className="dot" />
            </div>
          </div>
        </div>
        <div className="pc-box"><div className="pc-wire" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/story/container.webp" alt="Container lowered by crane" width={700} height={748} />
        </div>

        <div className="pc-panel">
          {STEPS.map((s, n) => (
            <div key={s.svc} className="pc-step">
              <p className="kicker justify-center">{s.svc}</p>
              <h2 className="display">{s.title}</h2>
              <p className="txt">{s.text}</p>
              {n === 1 && <ul className="pc-ticks">{TICKS.map((t) => <li key={t}><i>✓</i>{t}</li>)}</ul>}
              {n === 3 && <><div className="pc-bar"><i /></div><small className="pc-lift">Lifting aboard…</small></>}
              {n === 4 && <Link href="/quote" className="btn btn-gold mt-6">Request a quote</Link>}
            </div>
          ))}
        </div>

        <nav className="pc-rail" aria-label="Port call steps">
          {RAIL.map((r, n) => (
            <span key={r} className="contents">
              <span className="s"><b /><span>{r}</span></span>
              {n < RAIL.length - 1 && <span className="ln"><i /></span>}
            </span>
          ))}
        </nav>
      </div>
    </section>
  );
}
