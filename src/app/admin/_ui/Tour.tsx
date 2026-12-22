"use client";
import { useEffect, useState } from "react";
import { Icon, type IconName } from "./icons";

// First-time walkthrough of the admin. Shows once per person on each device,
// and can be replayed from "Take the tour" at the bottom of the menu.

type Step = { target?: string; icon: IconName; title: string; body: string };

function steps(first: string, owner: boolean): Step[] {
  return [
    { icon: "overview", title: `Welcome, ${first}`, body: "This is where you run the MAREX website. Here's a one-minute tour of where everything is." },
    { target: "/admin", icon: "overview", title: "Overview", body: "Visitors to the website, what's waiting for a reply, and what the team has done. Switch to Calendar to see any single day." },
    { target: "/admin/enquiries", icon: "enquiries", title: "Enquiries", body: "Quote requests and messages from the website. Reply by email, WhatsApp or phone, then set the status so the team knows it's handled." },
    { target: "/admin/applications", icon: "crew", title: "Crew applications", body: "Seafarer applications. Open CVs and certificates right here, then mark people as shortlisted, contacted or not suitable." },
    { target: "/admin/subscribers", icon: "subscribers", title: "Subscribers", body: "Everyone who signed up for news by email. Download the full list as a spreadsheet any time." },
    { target: "/admin/news", icon: "news", title: "News", body: "Post notices and updates. Choose how long each one stays up, pin important ones, and email them to subscribers." },
    { target: "/admin/fleet", icon: "fleet", title: "Fleet", body: "The vessels shown on the website. Change photos and descriptions, or add a new vessel." },
    { target: "/admin/faqs", icon: "faqs", title: "FAQs", body: "The questions and answers on the website. Edit, reorder or hide them." },
    { target: "/admin/settings", icon: "settings", title: "Site settings", body: "Phone, WhatsApp, email, address and where enquiries are sent. Change them once and the whole website updates." },
    ...(owner ? [{ target: "/admin/team", icon: "team" as IconName, title: "Team", body: "Add people, choose what they can do, copy the team sign-in link, and see who did what." }] : []),
    { icon: "check", title: "You're all set", body: "You can take this tour again any time from “Take the tour” at the bottom of the menu." },
  ];
}

export function Tour({ userId, name, owner }: { userId: string; name: string; owner: boolean }) {
  const key = `marex-tour-${userId}`;
  const list = steps(name.split(" ")[0], owner);
  const [i, setI] = useState<number | null>(null);
  const [box, setBox] = useState<DOMRect | null>(null);

  useEffect(() => {
    const start = () => setI(0);
    window.addEventListener("marex-tour", start);
    let t: ReturnType<typeof setTimeout> | undefined;
    try { if (!localStorage.getItem(key)) t = setTimeout(start, 600); } catch {}
    return () => { window.removeEventListener("marex-tour", start); clearTimeout(t); };
  }, [key]);

  const step = i == null ? null : list[i];
  const target = step?.target;
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = target ? [...document.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`)].find((e) => e.offsetParent) : null;
        setBox(el ? el.getBoundingClientRect() : null);
      });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", measure); };
  }, [target, i]);

  const close = () => { try { localStorage.setItem(key, "1"); } catch {} setI(null); };
  useEffect(() => {
    if (i == null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setI((n) => (n! < list.length - 1 ? n! + 1 : n));
      if (e.key === "ArrowLeft") setI((n) => (n! > 0 ? n! - 1 : n));
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  if (i == null || !step) return null;
  const last = i === list.length - 1;
  const pad = 6;
  const card = (
    <div role="dialog" aria-modal aria-labelledby="tour-title"
      className="w-[min(360px,calc(100vw-32px))] rounded-2xl bg-white p-6 shadow-2xl shadow-navy-950/30 ring-1 ring-black/5"
      style={box ? { position: "fixed", left: box.right + 20, top: Math.min(Math.max(16, box.top - 24), window.innerHeight - 280) } : undefined}>
      <span className="grid size-11 place-items-center rounded-xl bg-[#eef5f8] text-teal-700"><Icon name={step.icon} className="size-[22px]" /></span>
      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">{i === 0 ? "Quick tour" : last ? "Done" : `${i} of ${list.length - 2}`}</p>
      <h2 id="tour-title" className="mt-1 text-xl font-semibold">{step.title}</h2>
      <p className="mt-2 text-[0.95rem] leading-relaxed text-slate">{step.body}</p>
      {step.target && !box && <p className="mt-3 rounded-lg bg-[#f6f9fb] px-3 py-2 text-xs text-slate">On a phone, find it in the menu <span className="font-semibold text-ink">☰</span> at the top right.</p>}
      <div className="mt-6 flex items-center justify-between gap-3">
        <div className="flex gap-1">{list.map((_, n) => <span key={n} className={`h-1.5 rounded-full transition-all ${n === i ? "w-5 bg-brand" : "w-1.5 bg-[#d6dee7]"}`} />)}</div>
        <div className="flex items-center gap-1">
          {!last && <button onClick={close} className="abtn !min-h-10 !px-3 text-slate hover:text-ink">Skip</button>}
          {i > 0 && !last && <button onClick={() => setI(i - 1)} className="abtn abtn-line !min-h-10 !px-3" aria-label="Back"><Icon name="back" className="size-4" /></button>}
          <button onClick={() => (last ? close() : setI(i + 1))} className="abtn abtn-primary !min-h-10">{i === 0 ? "Start" : last ? "Finish" : "Next"}</button>
        </div>
      </div>
    </div>
  );
  return (
    <div className="fixed inset-0 z-[60]">
      {box ? (
        <>
          <button aria-label="Close tour" onClick={close} className="absolute inset-0 cursor-default" />
          <div className="pointer-events-none fixed rounded-xl ring-2 ring-gold-400 transition-all duration-300 ease-out"
            style={{ left: box.left - pad, top: box.top - pad, width: box.width + pad * 2, height: box.height + pad * 2, boxShadow: "0 0 0 9999px rgb(6 15 28 / .55)" }} />
          {card}
        </>
      ) : (
        <div className="grid h-full place-items-center bg-navy-950/55 p-4 backdrop-blur-[2px]">{card}</div>
      )}
    </div>
  );
}

export function TourButton() {
  return (
    <button onClick={() => window.dispatchEvent(new Event("marex-tour"))} className="flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm text-white/60 hover:bg-white/5 hover:text-white">
      <Icon name="faqs" className="size-[18px]" />Take the tour
    </button>
  );
}
