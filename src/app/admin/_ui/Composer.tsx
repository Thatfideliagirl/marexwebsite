"use client";
import { useActionState, useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import type { Template } from "@/lib/server/admin-data";
import type { Result } from "../actions";
import { Icon } from "./icons";

// Fills {first_name}, {ref} and the rest. Anything unknown is left for the person to edit.
export function fill(text: string, vars: Record<string, string>) {
  return text.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ? vars[k] : m));
}

type Props = {
  templates: Template[]; vars: Record<string, string>; to: string; action: (p: Result | null, f: FormData) => Promise<Result>;
  hidden?: Record<string, string>; sendLabel?: string; confirmText?: string; note?: React.ReactNode;
};

// Write an email from a template, then send it from the website, open it in Gmail, or copy it.
export function Composer({ templates, vars, to, action, hidden = {}, sendLabel = "Send email", confirmText, note }: Props) {
  const [res, run] = useActionState(action, null);
  const [pick, setPick] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [copied, setCopied] = useState(false);
  const use = (id: string) => {
    setPick(id); const t = templates.find((x) => x.id === id); if (!t) return;
    setSubject(fill(t.subject, vars)); setBody(fill(t.body, vars)); setCopied(false);
  };
  const gmail = useMemo(() => `https://mail.google.com/mail/?view=cm&fs=1${to.includes("@") ? `&to=${encodeURIComponent(to)}` : ""}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, [to, subject, body]);
  const blanks = /\[[^\]]+\]/.test(body);
  return (
    <form action={run} onSubmit={(e) => { if (confirmText && !confirm(confirmText)) e.preventDefault(); }} className="space-y-4">
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {to.includes("@") && <p className="text-sm text-slate">To: <a href={gmail} target="_blank" rel="noreferrer" title="Open this message in Gmail" className="font-semibold text-teal-700 underline-offset-4 hover:underline">{to}</a> <span className="text-xs">(click to open in Gmail with your message)</span></p>}
      <div>
        <label className="lbl" htmlFor="tpl">Start from a template</label>
        <select id="tpl" value={pick} onChange={(e) => use(e.target.value)} className="inp">
          <option value="">Choose a template, or write your own…</option>
          {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>
      <div><label className="lbl" htmlFor="subject">Subject</label><input id="subject" name="subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="inp" required /></div>
      <div>
        <label className="lbl" htmlFor="body">Message</label>
        <textarea id="body" name="body" value={body} onChange={(e) => setBody(e.target.value)} className="inp !min-h-[260px] leading-relaxed" required />
        {blanks && <p className="mt-1.5 text-xs font-medium text-[#8a5f00]">Replace the parts in [square brackets] before sending.</p>}
      </div>
      <label className="flex items-start gap-3 rounded-xl bg-[#f6f9fb] p-3 text-sm">
        <input type="checkbox" name="copy" className="mt-0.5 size-4 accent-brand" />
        <span><span className="font-semibold">Send a copy to the MAREX inbox</span><span className="block text-xs text-slate">Leave it unticked to save your daily email allowance. Every email sent is already noted on this page.</span></span>
      </label>
      {note}
      <div className="flex flex-wrap gap-2">
        <Send label={sendLabel} />
        <a href={gmail} target="_blank" rel="noreferrer" className="abtn abtn-line"><Icon name="site" className="size-[18px]" />Open in Gmail</a>
        <button type="button" className="abtn abtn-line" onClick={() => { navigator.clipboard.writeText(`${subject}\n\n${body}`); setCopied(true); }}><Icon name="file" className="size-[18px]" />{copied ? "Copied" : "Copy text"}</button>
      </div>
      <p className="text-xs text-slate">Open in Gmail and Copy text don&apos;t use the website&apos;s daily email allowance.</p>
      {res && <div role="status" className={`rounded-xl px-4 py-3 text-sm font-medium ${res.ok ? "bg-[#e8f6ee] text-[#16572f]" : "bg-[#fdeceb] text-[#912018]"}`}>{res.message}
        {!res.ok && to.includes("@") && subject && body && <div className="mt-3"><p className="mb-2 font-normal">Send it by hand instead. Everything is already written; just press Send:</p><HandSend to={to} subject={subject} body={body} /></div>}</div>}
    </form>
  );
}
function Send({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="abtn abtn-primary"><Icon name="mail" className="size-[18px]" />{pending ? "Sending…" : label}</button>;
}

export function CopyAll({ emails }: { emails: string[] }) {
  const [done, setDone] = useState(false);
  return <button type="button" className="abtn abtn-line" onClick={() => { navigator.clipboard.writeText(emails.join(", ")); setDone(true); }}><Icon name="file" className="size-[18px]" />{done ? `Copied ${emails.length} emails` : "Copy all emails"}</button>;
}

// "Send it by hand": opens Gmail (web) or the phone's email app with the message already written.
export function HandSend({ to, subject, body }: { to: string; subject: string; body: string }) {
  const su = encodeURIComponent(subject), bo = encodeURIComponent(body);
  return (
    <span className="flex flex-wrap gap-2">
      <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${su}&body=${bo}`} target="_blank" rel="noreferrer" className="abtn abtn-primary !min-h-10"><Icon name="mail" className="size-[18px]" />Open in Gmail</a>
      <a href={`mailto:${to}?subject=${su}&body=${bo}`} className="abtn abtn-line !min-h-10"><Icon name="phone" className="size-[18px]" />Email app</a>
    </span>
  );
}
