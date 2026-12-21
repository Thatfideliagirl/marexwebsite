import type { Metadata } from "next";
import Link from "next/link";
import { currentAdmin } from "@/lib/server/session";
import { getViews, getEnquiries, getSubscribers, getActivity, type View, type Enquiry } from "@/lib/server/admin-data";
import { PageHead, Card, Pill, Avatar, STATUS, ago, fmtNum, fmtTime, clock } from "../_ui/ui";
import { Icon } from "../_ui/icons";
import { VisitsChart } from "../_ui/VisitsChart";

export const metadata: Metadata = { title: "Overview" };

const DAY = 86400000, TZ = 3600000; // Lagos is UTC+1 all year
const dayKey = (t: string | number) => new Date(+new Date(t) + TZ).toISOString().slice(0, 10);
const label = (k: string, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) => new Date(`${k}T12:00:00Z`).toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
const PAGE: Record<string, string> = { "/": "Home", "/services": "Services", "/services/agency": "Shipping agency", "/services/manning": "Manning agency", "/services/logistics": "Marine logistics", "/quote": "Request a quote", "/careers": "Careers", "/fleet": "Fleet", "/about": "About", "/contact": "Contact", "/news": "News", "/faq": "FAQs", "/privacy": "Privacy" };
const country = new Intl.DisplayNames(["en"], { type: "region" });

function tally<T>(rows: T[], key: (r: T) => string | null | undefined, uniq?: (r: T) => string | null) {
  const m = new Map<string, Set<string> | number>();
  for (const r of rows) { const k = key(r); if (!k) continue;
    if (uniq) { const s = (m.get(k) as Set<string>) ?? new Set(); s.add(uniq(r) ?? ""); m.set(k, s); } else m.set(k, ((m.get(k) as number) ?? 0) + 1); }
  return [...m].map(([k, v]) => ({ k, n: typeof v === "number" ? v : v.size })).sort((a, b) => b.n - a.n);
}
const uniqueVisitors = (v: View[]) => new Set(v.map((x) => x.visitor ?? x.created_at)).size;

export default async function Overview({ searchParams }: PageProps<"/admin">) {
  const me = (await currentAdmin())!;
  const sp = await searchParams;
  const range = [7, 30, 90].includes(Number(sp.range)) ? Number(sp.range) : 30;
  const view = sp.view === "calendar" ? "calendar" : "chart";
  const now = clock();
  const today = dayKey(now);
  const month = typeof sp.month === "string" && /^\d{4}-\d{2}$/.test(sp.month) ? sp.month : today.slice(0, 7);
  const monthStart = new Date(`${month}-01T00:00:00Z`);
  const sinceMonth = Math.ceil((now - +monthStart) / DAY) + 2;
  const [views, enquiries, crew, subs, activity] = await Promise.all([
    getViews(Math.max(range * 2, view === "calendar" ? sinceMonth : 0)), getEnquiries("other"), getEnquiries("crew"), getSubscribers(), getActivity(8),
  ]);
  const inRange = (t: string, from: number, to: number) => { const x = +new Date(t); return x >= from && x < to; };
  const cur = views.filter((v) => inRange(v.created_at, now - range * DAY, now + 1)), prev = views.filter((v) => inRange(v.created_at, now - 2 * range * DAY, now - range * DAY));
  const e = (list: Enquiry[], from: number, to: number) => list.filter((x) => inRange(x.created_at, from, to)).length;
  const kpis = [
    { label: "Visitors", value: uniqueVisitors(cur), was: uniqueVisitors(prev), icon: "crew" as const },
    { label: "Page views", value: cur.length, was: prev.length, icon: "eye" as const },
    { label: "Enquiries", value: e(enquiries, now - range * DAY, now + 1), was: e(enquiries, now - 2 * range * DAY, now - range * DAY), icon: "enquiries" as const, href: "/admin/enquiries" },
    { label: "Crew applications", value: e(crew, now - range * DAY, now + 1), was: e(crew, now - 2 * range * DAY, now - range * DAY), icon: "file" as const, href: "/admin/applications" },
  ];

  // daily series
  const byDay = new Map<string, View[]>();
  for (const v of views) { const k = dayKey(v.created_at); (byDay.get(k) ?? byDay.set(k, []).get(k)!).push(v); }
  const series = Array.from({ length: range }, (_, i) => { const k = dayKey(now - (range - 1 - i) * DAY); const d = byDay.get(k) ?? []; return { key: k, label: label(k), visitors: uniqueVisitors(d), views: d.length }; });

  const pages = tally(cur, (v) => v.path, (v) => v.visitor).slice(0, 6);
  const firstRef = new Map<string, string>();
  for (const v of cur) { const id = v.visitor ?? v.created_at; if (v.referrer || !firstRef.has(id)) firstRef.set(id, v.referrer || firstRef.get(id) || "Direct or typed"); }
  const sources = tally([...firstRef.values()], (r) => r).slice(0, 5);
  const devices = tally(cur, (v) => v.device, (v) => v.visitor);
  const countries = tally(cur, (v) => v.country, (v) => v.visitor).slice(0, 5);
  const waiting = [...enquiries, ...crew].filter((x) => x.status === "new").sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)).slice(0, 5);
  const activeSubs = subs.filter((s) => s.status === "active").length, newSubs = subs.filter((s) => s.status === "active" && +new Date(s.created_at) > now - 30 * DAY).length;
  const hour = new Date(now + TZ).getUTCHours();
  const q = (p: Record<string, string | number>) => "?" + new URLSearchParams({ range: String(range), view, ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, String(v)])) }).toString();

  return (
    <>
      <PageHead kicker="Overview" title={`Good ${hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, ${me.name.split(" ")[0]}`}
        sub={waiting.length ? <>You have <b className="text-ink">{waiting.length} new {waiting.length === 1 ? "message" : "messages"}</b> waiting for a reply.</> : "Nothing is waiting for a reply."}
        actions={<Segmented items={[7, 30, 90].map((r) => ({ href: q({ range: r }), label: `${r} days`, on: r === range }))} />} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {kpis.map((k) => {
          const diff = k.was ? Math.round(((k.value - k.was) / k.was) * 100) : null;
          const body = (
            <>
              <div className="flex items-center justify-between"><p className="text-sm font-medium text-slate">{k.label}</p><span className="grid size-8 place-items-center rounded-lg bg-[#f0f5f8] text-teal-700"><Icon name={k.icon} className="size-[17px]" /></span></div>
              <p className="mt-3 font-display text-[2rem] font-semibold leading-none tracking-tight sm:text-[2.3rem]">{fmtNum(k.value)}</p>
              <p className="mt-2.5 text-xs text-slate">{diff == null ? `last ${range} days` : <><span className={`font-semibold ${diff >= 0 ? "text-[#1f7a45]" : "text-[#b42318]"}`}>{diff >= 0 ? "▲" : "▼"} {Math.abs(diff)}%</span> vs previous {range} days</>}</p>
            </>
          );
          return k.href ? <Link key={k.label} href={k.href} className="card block p-4 transition hover:border-[#c5d3df] sm:p-5">{body}</Link> : <div key={k.label} className="card p-4 sm:p-5">{body}</div>;
        })}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card title={view === "chart" ? "Visitors per day" : `Calendar · ${label(`${month}-01`, { month: "long", year: "numeric" })}`}
          action={<Segmented small items={[{ href: q({ view: "chart" }), label: "Chart", icon: "chart", on: view === "chart" }, { href: q({ view: "calendar" }), label: "Calendar", icon: "calendar", on: view === "calendar" }]} />}>
          {view === "chart" ? <VisitsChart data={series} /> : <Calendar month={month} today={today} byDay={byDay} enquiries={enquiries} crew={crew} sel={typeof sp.day === "string" ? sp.day : null} q={q} />}
        </Card>
        <div className="grid gap-4">
          <Card title="Waiting for a reply" action={<Link href="/admin/enquiries" className="text-sm font-semibold text-teal-700 hover:underline">All</Link>} pad={false}>
            {waiting.length ? <ul className="divide-y divide-[#eef2f6] px-2 pb-2 pt-1">{waiting.map((w, i) => (
              <li key={w.id}><Link href={`/admin/${w.kind === "crew" ? "applications" : "enquiries"}?id=${w.id}`} className="row-link flex items-center gap-3 rounded-xl px-3 py-2.5">
                <Avatar name={w.name} size={34} tone={i} />
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{w.name}</span><span className="block truncate text-xs text-slate">{w.kind === "crew" ? `Crew · ${w.details.rank ?? "Application"}` : w.kind === "quote" ? "Quote request" : "Message"}</span></span>
                <span className="text-xs text-slate">{ago(w.created_at, now)}</span>
              </Link></li>))}</ul> : <p className="px-6 pb-6 pt-3 text-sm text-slate">All caught up.</p>}
          </Card>
          <Card title="Newsletter">
            <div className="flex items-end justify-between"><p className="font-display text-[2rem] font-semibold leading-none">{fmtNum(activeSubs)}</p><Link href="/admin/subscribers" className="text-sm font-semibold text-teal-700 hover:underline">See list</Link></div>
            <p className="mt-2 text-xs text-slate">active subscribers · <span className="font-semibold text-[#1f7a45]">+{newSubs}</span> in the last 30 days</p>
          </Card>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card title="Top pages"><Bars rows={pages.map((p) => ({ k: PAGE[p.k] ?? p.k, n: p.n }))} /></Card>
        <Card title="How they found you"><Bars rows={sources.map((s) => ({ k: s.k === "google.com" ? "Google search" : s.k === "wa.me" ? "WhatsApp" : s.k === "instagram.com" ? "Instagram" : s.k === "linkedin.com" ? "LinkedIn" : s.k === "bing.com" ? "Bing search" : s.k, n: s.n }))} /></Card>
        <Card title="Devices"><Bars rows={devices.map((d) => ({ k: d.k[0].toUpperCase() + d.k.slice(1), n: d.n }))} pct /></Card>
        <Card title="Countries"><Bars rows={countries.map((c) => ({ k: safeCountry(c.k), n: c.n }))} /></Card>
      </div>

      <Card className="mt-4" title="Recent team activity" action={me.role === "owner" ? <Link href="/admin/team" className="text-sm font-semibold text-teal-700 hover:underline">Team</Link> : undefined} pad={false}>
        <ul className="divide-y divide-[#eef2f6] px-2 pb-2 pt-1">{activity.map((a, i) => (
          <li key={a.id} className="flex items-center gap-3 px-3 py-3">
            <Avatar name={a.actor ?? "?"} size={32} tone={i % 3} />
            <p className="min-w-0 flex-1 text-sm"><b className="font-semibold">{a.actor}</b> <span className="text-slate">{lower(a.action)}</span>{a.target && <> · <span className="text-ink">{a.target}</span></>}</p>
            <span className="shrink-0 text-xs text-slate" title={fmtTime(a.created_at)}>{ago(a.created_at, now)}</span>
          </li>))}</ul>
      </Card>
      <p className="mt-6 text-center text-xs text-slate">Visitor numbers are anonymous: no cookies, no names. Each person counts once a day.</p>
    </>
  );
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
function safeCountry(c: string) { try { return country.of(c) ?? c; } catch { return c; } }

function Segmented({ items, small }: { items: { href: string; label: string; on: boolean; icon?: "chart" | "calendar" }[]; small?: boolean }) {
  return (
    <div className={`inline-flex rounded-full border border-[#dfe6ed] bg-white p-1 ${small ? "text-xs" : "text-sm"}`}>
      {items.map((i) => <Link key={i.label} href={i.href} scroll={false} className={`inline-flex items-center gap-1.5 rounded-full font-semibold transition ${small ? "px-3 py-1.5" : "px-3.5 py-1.5"} ${i.on ? "bg-brand text-white" : "text-slate hover:text-ink"}`}>{i.icon && <Icon name={i.icon} className="size-4" />}{i.label}</Link>)}
    </div>
  );
}

function Bars({ rows, pct }: { rows: { k: string; n: number }[]; pct?: boolean }) {
  if (!rows.length) return <p className="text-sm text-slate">No visits yet.</p>;
  const max = Math.max(...rows.map((r) => r.n)), total = rows.reduce((a, r) => a + r.n, 0);
  return (
    <ul className="space-y-3.5">{rows.map((r) => (
      <li key={r.k} className="group" title={`${r.k}: ${r.n} visitors`}>
        <div className="flex items-baseline justify-between gap-3 text-sm"><span className="truncate">{r.k}</span><span className="font-semibold">{pct ? `${Math.round((r.n / total) * 100)}%` : fmtNum(r.n)}</span></div>
        <div className="mt-1.5 h-1.5 rounded-full bg-[#eef2f6]"><div className="h-full rounded-full bg-teal-500 transition-[filter] group-hover:brightness-90" style={{ width: `${Math.max(3, (r.n / max) * 100)}%` }} /></div>
      </li>))}</ul>
  );
}

function Calendar({ month, today, byDay, enquiries, crew, sel, q }: { month: string; today: string; byDay: Map<string, View[]>; enquiries: Enquiry[]; crew: Enquiry[]; sel: string | null; q: (p: Record<string, string | number>) => string }) {
  const [y, m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)), days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // Monday first
  const keys = Array.from({ length: days }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
  const counts = Object.fromEntries(keys.map((k) => [k, uniqueVisitors(byDay.get(k) ?? [])]));
  const seen = keys.filter((k) => k <= today).map((k) => counts[k]);
  const max = Math.max(1, ...seen), min = Math.min(max - 1, ...seen.filter((n) => n > 0));
  const evts = (list: Enquiry[]) => { const o: Record<string, Enquiry[]> = {}; for (const x of list) (o[dayKey(x.created_at)] ??= []).push(x); return o; };
  const eq = evts(enquiries), cr = evts(crew);
  const prev = new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7), next = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7);
  const pick = sel && keys.includes(sel) ? sel : today.startsWith(month) ? today : null;
  const shade = (n: number) => n === 0 ? "#f4f7fa" : ["#e3f5f5", "#bfe8e8", "#8fd5d5", "#4fbcbf", "#0b8f96"][Math.min(4, Math.floor(((n - min) / (max - min)) * 4.999))];
  const pv = pick ? byDay.get(pick) ?? [] : [];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_250px]">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <Link href={q({ month: prev })} scroll={false} className="abtn abtn-line !min-h-9 !px-3" aria-label="Previous month"><Icon name="back" className="size-4" /></Link>
          <p className="font-display font-semibold">{label(`${month}-01`, { month: "long", year: "numeric" })}</p>
          {next <= today.slice(0, 7) ? <Link href={q({ month: next })} scroll={false} className="abtn abtn-line !min-h-9 !px-3" aria-label="Next month"><Icon name="arrow" className="size-4" /></Link> : <span className="w-[46px]" />}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[0.7rem] font-semibold uppercase tracking-wider text-slate sm:gap-1.5">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d} className="pb-1">{d.slice(0, 1)}<span className="hidden sm:inline">{d.slice(1)}</span></span>)}</div>
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {Array.from({ length: lead }, (_, i) => <span key={`l${i}`} />)}
          {keys.map((k, i) => {
            const n = counts[k], future = k > today, dark = (n - min) / (max - min) >= 0.6;
            return (
              <Link key={k} href={q({ month, day: k })} scroll={false} aria-label={`${label(k)}: ${n} visitors`}
                className={`relative flex aspect-square flex-col justify-between rounded-lg p-1.5 text-left transition sm:rounded-xl sm:p-2 ${future ? "pointer-events-none opacity-40" : "hover:ring-2 hover:ring-brand/30"} ${pick === k ? "ring-2 ring-brand" : ""}`} style={{ background: future ? "#f8fafc" : shade(n) }}>
                <span className={`text-[0.7rem] font-semibold sm:text-xs ${dark ? "text-white" : "text-ink"} ${k === today ? "underline decoration-gold-400 decoration-2 underline-offset-2" : ""}`}>{i + 1}</span>
                {!future && <span className={`hidden text-[0.7rem] font-semibold sm:block ${dark ? "text-white" : "text-ink/80"}`}>{n}</span>}
                <span className="absolute right-1.5 top-1.5 flex gap-0.5 sm:right-2 sm:top-2">{eq[k] && <span className="size-1.5 rounded-full bg-brand ring-1 ring-white sm:size-2" />}{cr[k] && <span className="size-1.5 rounded-full bg-gold-400 ring-1 ring-white sm:size-2" />}</span>
              </Link>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate">
          <span className="inline-flex items-center gap-1.5">Fewer {["#e3f5f5", "#bfe8e8", "#8fd5d5", "#4fbcbf", "#0b8f96"].map((c) => <span key={c} className="size-3 rounded" style={{ background: c }} />)} more visitors</span>
          <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-brand" />Enquiry</span>
          <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-gold-400" />Crew application</span>
        </div>
      </div>
      <div className="rounded-2xl bg-[#f6f9fb] p-4">
        {pick ? (
          <>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">{label(pick, { weekday: "long" })}</p>
            <p className="font-display text-lg font-semibold">{label(pick, { day: "numeric", month: "long" })}</p>
            <dl className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-white p-3"><dt className="text-xs text-slate">Visitors</dt><dd className="font-display text-xl font-semibold">{counts[pick]}</dd></div>
              <div className="rounded-xl bg-white p-3"><dt className="text-xs text-slate">Page views</dt><dd className="font-display text-xl font-semibold">{pv.length}</dd></div>
            </dl>
            <p className="mt-4 text-xs font-semibold text-slate">Came in that day</p>
            <ul className="mt-2 space-y-1.5">
              {[...(eq[pick] ?? []), ...(cr[pick] ?? [])].map((x) => (
                <li key={x.id}><Link href={`/admin/${x.kind === "crew" ? "applications" : "enquiries"}?id=${x.id}`} className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-sm hover:ring-1 hover:ring-[#d6dee7]">
                  <span className="min-w-0"><span className="block truncate font-semibold">{x.name}</span><span className="text-xs text-slate">{x.kind === "crew" ? "Crew application" : x.kind === "quote" ? "Quote request" : "Message"}</span></span><Pill tone={STATUS[x.status]?.tone}>{STATUS[x.status]?.label}</Pill></Link></li>
              ))}
              {!eq[pick] && !cr[pick] && <li className="text-sm text-slate">No enquiries or applications.</li>}
            </ul>
            {!!pv.length && <><p className="mt-4 text-xs font-semibold text-slate">Most viewed</p><ul className="mt-2 space-y-1 text-sm">{tally(pv, (v) => v.path).slice(0, 3).map((p) => <li key={p.k} className="flex justify-between"><span>{PAGE[p.k] ?? p.k}</span><span className="font-semibold">{p.n}</span></li>)}</ul></>}
          </>
        ) : <p className="text-sm text-slate">Pick a day to see what happened.</p>}
      </div>
    </div>
  );
}
