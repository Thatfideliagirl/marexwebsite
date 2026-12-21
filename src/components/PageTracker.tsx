"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Counts a page view for the admin's visitor numbers. No cookies and nothing personal:
// the server stores the path, the referring site, the country and the device type.
export function PageTracker() {
  const path = usePathname();
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_DEMO === "1" || navigator.webdriver) return;
    const body = JSON.stringify({ path, ref: document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : "" });
    if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
  }, [path]);
  return null;
}
