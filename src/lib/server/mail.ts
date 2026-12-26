import "server-only";
import { site } from "@/config/site";
import { db } from "./supabase";

// Sends through Resend. Until MAREX's domain is verified in Resend, the sender must be
// onboarding@resend.dev and Resend only delivers to the Resend account's own address,
// so acknowledgements to the public will fail quietly; company notifications still arrive.
const FROM = process.env.MAIL_FROM || "MAREX <onboarding@resend.dev>";
const SITE = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://www.marexshipping.com";
export const NOTIFY_TO = process.env.NOTIFY_EMAIL || site.email || "";
// The inbox that gets enquiry alerts and copies: "Notification email" in Site settings, else the default above.
export async function notifyTo(): Promise<string> {
  try {
    const { data } = (await db()?.from("site_settings").select("value").eq("key", "notify_email").maybeSingle()) ?? {};
    const v = (data?.value ?? "").trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return v;
  } catch {}
  return NOTIFY_TO;
}

export function esc(s: unknown) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function shell(title: string, inner: string) {
  return `<div style="font-family:Arial,Helvetica,sans-serif;background:#eef2f6;padding:24px">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden">
    <div style="background:#0a1a2f;padding:22px 24px"><img src="${SITE}/brand/email-logo.png" width="200" height="47" alt="MAREX" style="display:block;border:0;color:#ffffff;font-weight:700;font-size:20px;letter-spacing:2px"></div>
    <div style="height:3px;background:#e0b85c;line-height:3px;font-size:0">&nbsp;</div>
    <div style="padding:24px;color:#0b1626;font-size:15px;line-height:1.6">
      ${title ? `<h1 style="font-size:20px;margin:0 0 12px">${esc(title)}</h1>` : ""}${inner}
    </div>
    <div style="padding:16px 24px;color:#475467;font-size:12px;border-top:1px solid #eef2f6">
      <strong style="color:#0b1626">${esc(site.legalName)}</strong><br>${esc(site.address)}<br>
      <a href="${SITE}" style="color:#0b6474;text-decoration:none">www.marexshipping.com</a> · ${esc(site.phone ?? "")}
    </div>
  </div></div>`;
}

// Plain text typed in the admin (templates, replies) -> safe email HTML with paragraphs.
export function textToHtml(text: string) {
  return text.trim().split(/\n{2,}/).map((p) => `<p style="margin:0 0 14px">${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
}

export async function sendMail(opts: { to: string; subject: string; html: string; replyTo?: string; cc?: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !opts.to) return false;
  const inbox = opts.replyTo ? "" : await notifyTo();
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [opts.to], subject: opts.subject, html: opts.html, ...(opts.cc ? { cc: [opts.cc] } : {}), ...((opts.replyTo || inbox) ? { reply_to: opts.replyTo || inbox } : {}) }),
    });
    if (!r.ok) console.error("resend", r.status, await r.text().catch(() => ""));
    return r.ok;
  } catch (e) {
    console.error("resend", e);
    return false;
  }
}
