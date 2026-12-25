import "server-only";
import { db } from "./supabase";
import { DEMO } from "./session";
import { defaultFleet } from "@/config/fleet";
import { faqs as defaultFaqs, site } from "@/config/site";

// Everything the admin reads. Each function falls back to sample data in local demo mode.

export type Enquiry = {
  id: string; ref: string; kind: "quote" | "contact" | "crew"; service: string | null; name: string; email: string;
  phone: string | null; company: string | null; message: string | null; details: Record<string, unknown>;
  files: string[]; status: string; admin_notes: string | null; created_at: string;
};
export type News = { id: string; slug: string; title: string; summary: string | null; body: string; cover_url: string | null; published: boolean; publish_at: string; display_days: number | null; pinned: boolean; notify_subscribers: boolean; notified_at: string | null; created_at: string };
export type Faq = { id: string; grp: string; question: string; answer: string; sort: number; published: boolean };
export type Fleet = { id: string; name: string; type: string | null; summary: string | null; uses: string[]; image_url: string | null; sort: number; published: boolean };
export type Subscriber = { id: string; email: string; status: string; created_at: string };
export type Member = { user_id: string; role: "owner" | "editor"; name: string | null; title: string | null; email: string | null; last_seen: string | null; created_at: string };
export type Activity = { id: number; actor: string | null; action: string; target: string | null; created_at: string; user_id?: string | null };
export type View = { path: string; referrer: string | null; country: string | null; device: string | null; visitor: string | null; created_at: string };

const DAY = 86400000;
const iso = (msAgo: number) => new Date(Date.now() - msAgo).toISOString();

// ---------- demo fixtures (local screenshots only) ----------
function rng(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
const demoEnquiries: Enquiry[] = [
  { id: "e1", ref: "MRX-Q-7K2PQA", kind: "quote", service: "agency", name: "Tunde Bakare", email: "t.bakare@deltamarine.ng", phone: "+234 803 555 0142", company: "Delta Marine Services", message: "MV Ocean Pride arriving Onne next week. Need full agency, clearance and a crew change for 6.", details: { vessel: "MV Ocean Pride", vessel_type: "Bulk carrier", port: "Onne", eta: "2026-12-28", etd: "2026-12-31", crew_change: "Yes, 6 crew" }, files: [], status: "new", admin_notes: null, created_at: iso(2.2 * 3600000) },
  { id: "e2", ref: "MRX-Q-7JZ1LM", kind: "quote", service: "logistics", name: "Ngozi Eze", email: "ngozi.eze@bonnyoffshore.com", phone: "+234 809 555 7781", company: "Bonny Offshore Ltd", message: "Spares delivery to a rig support vessel at anchorage. Two pallets, about 900 kg.", details: { items: "Engine spares, filters", weight: "900 kg", destination: "Bonny anchorage", needed_by: "2026-12-24" }, files: [], status: "in_progress", admin_notes: "Called Ngozi, waiting on the packing list.", created_at: iso(DAY * 1.1) },
  { id: "e3", ref: "MRX-E-7JX4RT", kind: "contact", service: "general", name: "Ibrahim Musa", email: "imusa@harbourtrade.ng", phone: null, company: "Harbour Trade Co.", message: "Do you handle ship chandelling for vessels at Port Harcourt main port? Looking for a regular supplier.", details: {}, files: [], status: "answered", admin_notes: null, created_at: iso(DAY * 2.4) },
  { id: "e4", ref: "MRX-Q-7JT8VB", kind: "quote", service: "manning", name: "Captain Rhys Morgan", email: "ops@northsea-ship.co.uk", phone: "+44 20 7946 0811", company: "North Sea Shipping", message: "Need 1 Chief Officer and 2 ABs for a 4-month contract on a PSV.", details: { ranks: ["Chief Officer", "AB x2"], contract: "4 months", vessel_type: "PSV", join_date: "2027-01-10" }, files: [], status: "new", admin_notes: null, created_at: iso(DAY * 3.2) },
  { id: "e5", ref: "MRX-E-7JQ2HN", kind: "contact", service: "general", name: "Amaka Obi", email: "amaka.obi@gmail.com", phone: "+234 816 555 2290", company: null, message: "Is there an office visit option? I want to discuss a partnership for marine catering.", details: {}, files: [], status: "closed", admin_notes: null, created_at: iso(DAY * 5.6) },
  { id: "e6", ref: "MRX-Q-7JM0ZC", kind: "quote", service: "agency", name: "Femi Adeyemi", email: "femi@westafricatankers.com", phone: "+234 802 555 6610", company: "West Africa Tankers", message: "Husbandry and bunkering coordination for MT Niger Star.", details: { vessel: "MT Niger Star", vessel_type: "Product tanker", port: "Port Harcourt", eta: "2027-01-03" }, files: [], status: "in_progress", admin_notes: null, created_at: iso(DAY * 8.3) },
];
const demoCrew: Enquiry[] = [
  { id: "c1", ref: "MRX-C-7K3ABX", kind: "crew", service: "manning", name: "Chinedu Okonkwo", email: "chinedu.okonkwo@gmail.com", phone: "+234 806 555 3417", company: null, message: "Available from January. 6 years on PSVs and crew boats in the Niger Delta.", details: { rank: "Second Officer", sea_time: "6 years", vessel_types: ["PSV", "Crew boat"], availability: "From 5 Jan 2027", nationality: "Nigerian", stcw: "Yes" }, files: ["demo/Chinedu_Okonkwo_CV.pdf", "demo/STCW_Certificate.png", "demo/Medical_Fitness.pdf"], status: "new", admin_notes: null, created_at: iso(4 * 3600000) },
  { id: "c2", ref: "MRX-C-7JY5QW", kind: "crew", service: "manning", name: "Blessing Akpan", email: "blessing.akpan@yahoo.com", phone: "+234 813 555 9021", company: null, message: "Looking for a cook position offshore.", details: { rank: "Chief Cook", sea_time: "4 years", vessel_types: ["Accommodation barge"], availability: "Immediately", nationality: "Nigerian", stcw: "Yes" }, files: ["demo/Blessing_Akpan_CV.pdf", "demo/STCW_Certificate.png"], status: "shortlisted", admin_notes: "Strong references. Call for interview.", created_at: iso(DAY * 1.7) },
  { id: "c3", ref: "MRX-C-7JV9KE", kind: "crew", service: "manning", name: "Samuel Etim", email: "s.etim@outlook.com", phone: "+234 705 555 1188", company: null, message: "Marine engineer, tugs and OSVs.", details: { rank: "Third Engineer", sea_time: "3 years", vessel_types: ["Tug", "OSV"], availability: "February 2027", nationality: "Nigerian", stcw: "Yes" }, files: ["demo/Samuel_Etim_CV.pdf"], status: "contacted", admin_notes: null, created_at: iso(DAY * 4.1) },
  { id: "c4", ref: "MRX-C-7JR3PD", kind: "crew", service: "manning", name: "Grace Ibe", email: "grace.ibe@gmail.com", phone: "+234 818 555 4402", company: null, message: "AB with DP awareness.", details: { rank: "Able Seaman", sea_time: "2 years", vessel_types: ["PSV"], availability: "Immediately", nationality: "Nigerian", stcw: "Yes" }, files: ["demo/Grace_Ibe_CV.pdf", "demo/STCW_Certificate.png"], status: "new", admin_notes: null, created_at: iso(DAY * 6.5) },
  { id: "c5", ref: "MRX-C-7JK7NS", kind: "crew", service: "manning", name: "Kelechi Nwosu", email: "kelechi.n@gmail.com", phone: "+234 807 555 7733", company: null, message: "Deck cadet seeking sea time.", details: { rank: "Deck Cadet", sea_time: "6 months", vessel_types: ["Tug"], availability: "Immediately", nationality: "Nigerian", stcw: "In progress" }, files: ["demo/Kelechi_Nwosu_CV.pdf"], status: "not_suitable", admin_notes: "No STCW yet. Ask to reapply.", created_at: iso(DAY * 11) },
];
const demoNews: News[] = [
  { id: "n1", slug: "holiday-port-hours", title: "Port and office hours over the holidays", summary: "Our duty team stays on call from 24 December to 2 January.", body: "Our office closes on public holidays, but the duty agent stays on call for vessels at Port Harcourt and Onne. Call or WhatsApp the main line.", cover_url: "/photos/service-agency.jpg", published: true, publish_at: iso(DAY * 2), display_days: 14, pinned: true, notify_subscribers: true, notified_at: iso(DAY * 2), created_at: iso(DAY * 2) },
  { id: "n2", slug: "marex-academy", title: "MAREX Academy opens for cadet applications", summary: "Training and sea-time placement for new Nigerian seafarers.", body: "Applications open in January.", cover_url: "/photos/service-manning.jpg", published: true, publish_at: iso(-DAY * 9), display_days: null, pinned: false, notify_subscribers: true, notified_at: null, created_at: iso(DAY * 1) },
  { id: "n3", slug: "new-crew-boat", title: "A second crew boat joins our Onne runs", summary: "More daily crew-change slots for offshore operators.", body: "", cover_url: "/photos/fleet-crewboat.jpg", published: true, publish_at: iso(DAY * 21), display_days: null, pinned: false, notify_subscribers: false, notified_at: null, created_at: iso(DAY * 21) },
  { id: "n4", slug: "nimasa-notice", title: "NIMASA notice on crew documentation", summary: "What changes for crew change paperwork this quarter.", body: "", cover_url: null, published: true, publish_at: iso(DAY * 70), display_days: 30, pinned: false, notify_subscribers: false, notified_at: null, created_at: iso(DAY * 70) },
  { id: "n5", slug: "draft-safety-week", title: "Safety week at the Eleme base", summary: null, body: "", cover_url: null, published: false, publish_at: iso(0), display_days: null, pinned: false, notify_subscribers: false, notified_at: null, created_at: iso(DAY * 0.3) },
];
const demoTeam: Member[] = [
  { user_id: "demo", role: "owner", name: "Adaeze Okafor", title: "Operations Manager", email: "ops@marex.example", last_seen: iso(60000), created_at: iso(DAY * 40) },
  { user_id: "u2", role: "editor", name: "Emeka Johnson", title: "Crewing Officer", email: "crewing@marex.example", last_seen: iso(3 * 3600000), created_at: iso(DAY * 30) },
  { user_id: "u3", role: "editor", name: "Halima Bello", title: "Communications", email: "media@marex.example", last_seen: iso(DAY * 2), created_at: iso(DAY * 12) },
];
const demoActivity: Activity[] = [
  { id: 9, actor: "Adaeze Okafor", user_id: "demo", action: "Signed in", target: null, created_at: iso(60000) },
  { id: 8, actor: "Emeka Johnson", user_id: "u2", action: "Shortlisted a crew application", target: "Blessing Akpan · MRX-C-7JY5QW", created_at: iso(3.1 * 3600000) },
  { id: 7, actor: "Emeka Johnson", user_id: "u2", action: "Opened a CV", target: "Chinedu_Okonkwo_CV.pdf", created_at: iso(3.4 * 3600000) },
  { id: 6, actor: "Adaeze Okafor", user_id: "demo", action: "Updated an enquiry", target: "Ngozi Eze · In progress", created_at: iso(DAY * 1) },
  { id: 5, actor: "Halima Bello", user_id: "u3", action: "Published news", target: "Port and office hours over the holidays", created_at: iso(DAY * 2) },
  { id: 4, actor: "Halima Bello", user_id: "u3", action: "Emailed subscribers", target: "214 subscribers", created_at: iso(DAY * 2) },
  { id: 3, actor: "Halima Bello", user_id: "u3", action: "Changed a fleet photo", target: "Crew boats", created_at: iso(DAY * 3) },
  { id: 2, actor: "Adaeze Okafor", user_id: "demo", action: "Edited an FAQ", target: "How do I get a quote?", created_at: iso(DAY * 5) },
  { id: 1, actor: "Adaeze Okafor", user_id: "demo", action: "Invited a teammate", target: "Halima Bello · Editor", created_at: iso(DAY * 12) },
];
function demoViews(days: number): View[] {
  const r = rng(42), out: View[] = [];
  const pages = ["/", "/", "/", "/services", "/services/agency", "/quote", "/careers", "/careers", "/fleet", "/about", "/contact", "/news", "/services/manning", "/services/logistics", "/faq"];
  const refs = [null, null, null, "google.com", "google.com", "instagram.com", "linkedin.com", "wa.me", "bing.com"];
  const countries = ["NG", "NG", "NG", "NG", "NG", "NG", "GB", "US", "GH", "NL", "AE", "NO"];
  for (let d = days - 1; d >= 0; d--) {
    const date = new Date(Date.now() - d * DAY); const wk = date.getDay();
    const base = 34 + (days - d) * 0.35 + (wk === 0 || wk === 6 ? -14 : 6) + (r() - 0.5) * 18;
    const visitors = Math.max(6, Math.round(base));
    for (let v = 0; v < visitors; v++) {
      const pagesSeen = 1 + Math.floor(r() * 2.6);
      const device = r() < 0.64 ? "mobile" : r() < 0.93 ? "desktop" : "tablet";
      const country = countries[Math.floor(r() * countries.length)], referrer = refs[Math.floor(r() * refs.length)];
      for (let p = 0; p < pagesSeen; p++) out.push({ path: pages[Math.floor(r() * pages.length)], referrer: p ? null : referrer, country, device, visitor: `${d}-${v}`, created_at: new Date(date.getTime() - r() * 8 * 3600000).toISOString() });
    }
  }
  return out;
}
const demoSubscribers: Subscriber[] = Array.from({ length: 214 }, (_, i) => {
  const names = ["ops", "chartering", "info", "crewing", "tunde", "ngozi", "ibrahim", "amaka", "femi", "procurement", "marine", "logistics", "admin", "kelechi", "grace"];
  const doms = ["deltamarine.ng", "gmail.com", "bonnyoffshore.com", "yahoo.com", "harbourtrade.ng", "outlook.com", "westafricatankers.com", "nnpc-partner.ng"];
  return { id: `s${i}`, email: `${names[i % names.length]}${i > 14 ? i : ""}@${doms[(i * 7) % doms.length]}`, status: i % 23 === 5 ? "unsubscribed" : "active", created_at: iso(DAY * (i * 0.42 + (i % 5) * 0.13)) };
});

// ---------- queries ----------
export async function getViews(sinceDays: number): Promise<View[]> {
  if (DEMO) { const all = demoViews(120); const from = Date.now() - sinceDays * DAY; return all.filter((v) => +new Date(v.created_at) >= from); }
  const supa = db(); if (!supa) return [];
  const out: View[] = [];
  for (let page = 0; page < 20; page++) {
    const { data } = await supa.from("page_views").select("path,referrer,country,device,visitor,created_at")
      .gte("created_at", iso(sinceDays * DAY)).order("created_at", { ascending: false }).range(page * 1000, page * 1000 + 999);
    if (!data?.length) break; out.push(...data); if (data.length < 1000) break;
  }
  return out;
}

export async function getEnquiries(kind: "crew" | "other", sinceDays?: number): Promise<Enquiry[]> {
  if (DEMO) return kind === "crew" ? demoCrew : demoEnquiries;
  const supa = db(); if (!supa) return [];
  let q = supa.from("enquiries").select("*").order("created_at", { ascending: false }).limit(500);
  q = kind === "crew" ? q.eq("kind", "crew") : q.neq("kind", "crew");
  if (sinceDays) q = q.gte("created_at", iso(sinceDays * DAY));
  const { data } = await q; return (data ?? []) as Enquiry[];
}
export async function getEnquiry(id: string): Promise<Enquiry | null> {
  if (DEMO) return [...demoEnquiries, ...demoCrew].find((e) => e.id === id) ?? null;
  const { data } = (await db()?.from("enquiries").select("*").eq("id", id).maybeSingle()) ?? {};
  return (data as Enquiry) ?? null;
}
export async function countNew(): Promise<{ enquiries: number; crew: number }> {
  if (DEMO) return { enquiries: demoEnquiries.filter((e) => e.status === "new").length, crew: demoCrew.filter((e) => e.status === "new").length };
  const supa = db(); if (!supa) return { enquiries: 0, crew: 0 };
  const [a, b] = await Promise.all([
    supa.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new").neq("kind", "crew"),
    supa.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new").eq("kind", "crew"),
  ]);
  return { enquiries: a.count ?? 0, crew: b.count ?? 0 };
}

export async function getNews(): Promise<News[]> {
  if (DEMO) return demoNews;
  const { data } = (await db()?.from("news").select("*").order("pinned", { ascending: false }).order("publish_at", { ascending: false })) ?? {};
  return (data ?? []) as News[];
}
export async function getFaqs(): Promise<{ rows: Faq[]; fromDb: boolean }> {
  const fallback = defaultFaqs.map((f, i) => ({ id: `d${i}`, grp: f.group, question: f.q, answer: f.a, sort: i, published: true }));
  if (DEMO) return { rows: fallback, fromDb: true };
  const { data } = (await db()?.from("faqs").select("*").order("sort")) ?? {};
  return data?.length ? { rows: data as Faq[], fromDb: true } : { rows: fallback, fromDb: false };
}
export const fleetDefaults: Fleet[] = defaultFleet.map((f, i) => ({ id: f.id, name: f.name, type: f.type, summary: f.summary, uses: f.uses, image_url: `/photos/fleet-${f.id === "crew" ? "crewboat" : f.id}.jpg`, sort: i, published: true }));
export async function getFleet(): Promise<{ rows: Fleet[]; fromDb: boolean }> {
  if (DEMO) return { rows: fleetDefaults, fromDb: true };
  const { data } = (await db()?.from("fleet").select("*").order("sort")) ?? {};
  return data?.length ? { rows: data as Fleet[], fromDb: true } : { rows: fleetDefaults, fromDb: false };
}
export async function getSubscribers(): Promise<Subscriber[]> {
  if (DEMO) return demoSubscribers;
  const supa = db(); if (!supa) return [];
  const out: Subscriber[] = [];
  for (let page = 0; page < 50; page++) {
    const { data } = await supa.from("subscribers").select("id,email,status,created_at").order("created_at", { ascending: false }).range(page * 1000, page * 1000 + 999);
    if (!data?.length) break; out.push(...data); if (data.length < 1000) break;
  }
  return out;
}
export const settingDefaults: Record<string, string> = {
  phone: site.phone ?? "", whatsapp: "2348158678204", email: site.email ?? "", notify_email: site.email ?? "",
  instagram: site.instagram ?? "", facebook: "", linkedin: "", address: site.address, hours: "Mon to Fri, 8am to 5pm. Duty agent on call 24/7.",
  announcement: "", announcement_link: "",
};
export async function getSettings(): Promise<Record<string, string>> {
  if (DEMO) return { ...settingDefaults, announcement: "Holiday hours: our duty agent stays on call from 24 December to 2 January.", announcement_link: "/news" };
  const { data } = (await db()?.from("site_settings").select("key,value")) ?? {};
  return { ...settingDefaults, ...Object.fromEntries((data ?? []).map((r) => [r.key, r.value ?? ""])) };
}
export async function getTeam(): Promise<Member[]> {
  if (DEMO) return demoTeam;
  const { data } = (await db()?.from("admins").select("user_id,role,name,title,email,last_seen,created_at").order("created_at")) ?? {};
  return (data ?? []) as Member[];
}
export async function getActivity(limit = 60, userId?: string): Promise<Activity[]> {
  if (DEMO) return (userId ? demoActivity.filter((a) => a.user_id === userId) : demoActivity).slice(0, limit);
  let q = db()?.from("activity_log").select("*").order("created_at", { ascending: false }).limit(limit);
  if (!q) return [];
  if (userId) q = q.eq("user_id", userId);
  const { data } = await q; return (data ?? []) as Activity[];
}

// News is live when published, started, and inside its display window.
export function newsState(n: News, now = Date.now()) {
  const start = +new Date(n.publish_at);
  const end = n.display_days ? start + n.display_days * DAY : null;
  if (!n.published) return { label: "Draft", tone: "muted" as const, end };
  if (start > now) return { label: "Scheduled", tone: "gold" as const, end };
  if (end && end <= now) return { label: "Ended", tone: "muted" as const, end };
  return { label: "Live", tone: "good" as const, end };
}

// ---------- email templates ----------
// Saved in site_settings ("email_templates") as JSON, so no new table is needed.
// {first_name}, {name}, {ref}, {company}, {service}, {rank} and {sender} are filled in when used.
export type Template = { id: string; group: "enquiry" | "crew" | "subscribers"; name: string; subject: string; body: string };
const SIGN = "Kind regards,\n{sender}\nMAREX · Marine Experts Shipping Company Ltd\n+234 815 867 8204";
export const templateDefaults: Template[] = [
  { id: "t1", group: "enquiry", name: "Quote: we need a few details", subject: "Your MAREX quote request ({ref})",
    body: `Dear {first_name},\n\nThank you for your quote request. So we can give you an accurate price, please send us:\n\n- Vessel name and IMO number\n- Port and expected arrival date (ETA)\n- The services you need while she is alongside\n\nOnce we have these, we will send a written quote the same working day.\n\n${SIGN}` },
  { id: "t2", group: "enquiry", name: "Quote: here is our price", subject: "MAREX quote for {service} ({ref})",
    body: `Dear {first_name},\n\nThank you for choosing MAREX. Here is our quote for {service}:\n\n[Write the scope and the price here]\n\nThis quote is valid for 14 days. Reply to this email or message us on WhatsApp to confirm, and we will start preparing straight away.\n\n${SIGN}` },
  { id: "t3", group: "enquiry", name: "Message: general reply", subject: "Re: your message to MAREX ({ref})",
    body: `Dear {first_name},\n\nThank you for getting in touch with MAREX.\n\n[Write your reply here]\n\nIf it is easier to talk, call or WhatsApp us on +234 815 867 8204.\n\n${SIGN}` },
  { id: "t4", group: "crew", name: "Crew: shortlisted", subject: "Your MAREX application ({ref})",
    body: `Dear {first_name},\n\nThank you for applying to MAREX as {rank}. We have checked your documents and you are on our shortlist.\n\nWe will contact you as soon as a vessel needs your rank. Please keep your certificates valid and tell us if your availability changes.\n\n${SIGN}` },
  { id: "t5", group: "crew", name: "Crew: documents needed", subject: "Documents for your MAREX application ({ref})",
    body: `Dear {first_name},\n\nThank you for applying to MAREX. To complete your application, please reply with clear copies of:\n\n- [List the missing certificates or documents]\n\nPDF or clear photos are fine.\n\n${SIGN}` },
  { id: "t6", group: "crew", name: "Crew: not suitable right now", subject: "Your MAREX application ({ref})",
    body: `Dear {first_name},\n\nThank you for your interest in working with MAREX. We don't have a suitable role for your profile at the moment.\n\nWe will keep your application on file and contact you if that changes. We wish you fair winds.\n\n${SIGN}` },
  { id: "t7", group: "subscribers", name: "News: company update", subject: "News from MAREX",
    body: `Hello,\n\n[Write your update here: a new vessel, a new service, a recruitment drive]\n\nRead more on our website: www.marexshipping.com/news\n\n${SIGN}` },
  { id: "t8", group: "subscribers", name: "News: holiday hours", subject: "MAREX holiday hours",
    body: `Hello,\n\nOur office will be closed from [date] to [date]. Our duty agent stays on call 24/7 on +234 815 867 8204 for vessels in port.\n\nWe wish you a safe and happy holiday season.\n\n${SIGN}` },
];
export async function getTemplates(): Promise<Template[]> {
  if (DEMO) return templateDefaults;
  const { data } = (await db()?.from("site_settings").select("value").eq("key", "email_templates").maybeSingle()) ?? {};
  try { const list = JSON.parse(data?.value ?? ""); if (Array.isArray(list)) return list as Template[]; } catch {}
  return templateDefaults;
}
// Automatic emails: "on" unless switched off on the Templates page.
export async function getMailPrefs(): Promise<{ alert: boolean; thanks: boolean }> {
  if (DEMO) return { alert: true, thanks: true };
  const { data } = (await db()?.from("site_settings").select("key,value").in("key", ["mail_alert", "mail_thanks"])) ?? {};
  const m = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
  return { alert: m.mail_alert !== "off", thanks: m.mail_thanks !== "off" };
}
