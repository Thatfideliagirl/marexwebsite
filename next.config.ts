import type { NextConfig } from "next";

// PREVIEW=1 produces a static copy for the claude.ai preview link (no server, forms in demo mode).
const preview = process.env.PREVIEW === "1";

const nextConfig: NextConfig = {
  cacheComponents: !preview,
  partialPrefetching: !preview,
  ...(preview ? { output: "export" as const, trailingSlash: false, images: { unoptimized: true } } : {}),
  images: { remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }] },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
