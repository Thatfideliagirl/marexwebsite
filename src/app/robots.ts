import type { MetadataRoute } from "next";

// Search engines may index the public site, never the admin.
export default function robots(): MetadataRoute.Robots {
  const url = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://marexwebsite.vercel.app";
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }], host: url, sitemap: `${url}/sitemap.xml` };
}
