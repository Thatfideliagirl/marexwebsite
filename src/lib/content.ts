import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/server/supabase";
import { site, faqs as defaultFaqs } from "@/config/site";
import { defaultFleet, type FleetItem } from "@/config/fleet";

// What the public website shows, read from the admin's database with the built-in
// values as a fallback. Cached, and refreshed the moment an admin saves a change.

export type Contact = {
  phone: string | null; phoneHref: string; whatsapp: string | null; email: string | null; instagram: string | null;
  linkedin: string | null; facebook: string | null; address: string; hours: string; announcement: string; announcementLink: string;
};

export async function getContact(): Promise<Contact> {
  "use cache";
  cacheTag("settings");
  const { data } = (await db()?.from("site_settings").select("key,value")) ?? {};
  const v = Object.fromEntries((data ?? []).map((r) => [r.key, (r.value ?? "").trim()])) as Record<string, string>;
  const phone = v.phone ?? site.phone ?? "";
  const wa = (v.whatsapp ?? "").replace(/\D/g, "");
  return {
    phone: phone || null, phoneHref: `tel:${phone.replace(/[^\d+]/g, "")}`,
    whatsapp: wa ? `https://wa.me/${wa}` : v.whatsapp === "" ? null : site.whatsapp,
    email: (v.email ?? site.email) || null, instagram: (v.instagram ?? site.instagram) || null,
    linkedin: v.linkedin || null, facebook: v.facebook || null,
    address: v.address || site.address, hours: v.hours || "", announcement: v.announcement || "", announcementLink: v.announcement_link || "",
  };
}

export type PublicFaq = { group: string; q: string; a: string };
export async function getPublicFaqs(): Promise<PublicFaq[]> {
  "use cache";
  cacheTag("faqs");
  const { data } = (await db()?.from("faqs").select("grp,question,answer").eq("published", true).order("sort")) ?? {};
  return data?.length ? data.map((f) => ({ group: f.grp, q: f.question, a: f.answer })) : defaultFaqs;
}

const local: Record<string, FleetItem["img"]> = Object.fromEntries(defaultFleet.map((f) => [`/photos/fleet-${f.id === "crew" ? "crewboat" : f.id}.jpg`, f.img]));
export async function getPublicFleet(): Promise<FleetItem[]> {
  "use cache";
  cacheTag("fleet");
  const { data } = (await db()?.from("fleet").select("id,name,type,summary,uses,image_url").eq("published", true).order("sort")) ?? {};
  if (!data?.length) return defaultFleet;
  return data.map((f) => ({ id: f.id, name: f.name, type: f.type ?? "", summary: f.summary ?? "", uses: f.uses ?? [], img: (f.image_url && local[f.image_url]) || f.image_url || defaultFleet[0].img }));
}

export type PublicNews = { id: string; title: string; summary: string | null; body: string; cover_url: string | null; publish_at: string; pinned: boolean };
// Live posts only: published, started, and still inside their display window.
export async function getPublicNews(): Promise<PublicNews[]> {
  "use cache";
  cacheTag("news");
  cacheLife("hours");
  // Local preview only (ADMIN_DEMO=1, no database): one sample notice so the pop-up can be seen.
  if (process.env.ADMIN_DEMO === "1" && !process.env.SUPABASE_SECRET_KEY) return [{ id: "demo", title: "Holiday hours: duty agent on call 24/7", summary: "Our office closes 24 Dec to 2 Jan. Vessels in port are still covered day and night.", body: "", cover_url: "/photos/fleet-tug.jpg", publish_at: new Date().toISOString(), pinned: true }];
  const { data } = (await db()?.from("news").select("id,title,summary,body,cover_url,publish_at,pinned,published,display_days")
    .eq("published", true).order("pinned", { ascending: false }).order("publish_at", { ascending: false }).limit(60)) ?? {};
  const now = Date.now();
  return (data ?? []).filter((n) => +new Date(n.publish_at) <= now && (!n.display_days || +new Date(n.publish_at) + n.display_days * 86400000 > now));
}
