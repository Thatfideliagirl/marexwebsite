import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://marexwebsite.vercel.app";
const PAGES = ["", "/about", "/services", "/services/agency", "/services/manning", "/services/logistics", "/fleet", "/news", "/careers", "/quote", "/contact", "/faq", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p) => ({ url: SITE + p, changeFrequency: p === "/news" ? "weekly" : "monthly", priority: p === "" ? 1 : p === "/quote" ? 0.9 : 0.7 }));
}
