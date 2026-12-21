"use client";
import { useState } from "react";
import { Input, Area, Select } from "./Field";
import { submit as post } from "@/lib/submit";

const RANKS = ["Master", "Chief Officer", "2nd Officer", "3rd Officer", "Chief Engineer", "2nd Engineer", "3rd Engineer", "ETO", "Bosun", "AB", "OS", "Oiler", "Cook", "Offshore / onshore technician", "Other"];

export function SimpleForm({ kind }: { kind: "contact" | "crew" }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "err">("idle");
  const [ref, setRef] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setState("busy");
    const fd = new FormData(e.currentTarget); const o: Record<string, unknown> = { kind };
    fd.forEach((v, k) => { if (!(v instanceof File)) o[k] = v; });
    const r = await post("/api/enquiry", o);
    if (r.ok) { setRef(r.ref ?? ""); setState("done"); } else setState("err");
  }
  if (state === "done") return <div className="py-6"><p className="display text-3xl">Thank you. We&apos;ll be in touch.</p><p className="mt-3 text-slate">Your reference is <span className="font-mono text-ink">{ref}</span>.</p></div>;
  return (
    <form onSubmit={submit} className="grid gap-6 sm:grid-cols-2">
      <input name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <Input label="Full name" name="name" autoComplete="name" />
      <Input label="Email" name="email" type="email" autoComplete="email" />
      <Input label="Phone / WhatsApp" name="phone" type="tel" opt={kind === "contact"} />
      {kind === "contact" ? (<>
        <Input label="Company" name="company" opt />
        <div className="sm:col-span-2"><Select label="Subject" name="subject" options={["General enquiry", "Port & Agency", "Crew", "Logistics", "Partnership / supply", "Media"]} /></div>
        <div className="sm:col-span-2"><Area label="Message" name="message" rows={5} /></div>
      </>) : (<>
        <Select label="Rank" name="rank" options={RANKS} />
        <Input label="Sea time (months)" name="sea_time" type="number" min={0} />
        <Input label="Nationality" name="nationality" />
        <Input label="Available from" name="available" type="date" opt />
        <label className="block sm:col-span-2"><span className="text-sm font-medium">CV <span className="font-normal text-slate">(PDF or Word, up to 5 MB)</span></span>
          <input type="file" name="cv" required accept=".pdf,.doc,.docx" className="mt-2 block w-full rounded-[3px] border border-dashed border-ink/25 bg-white p-4 text-sm file:mr-4 file:rounded-full file:border-0 file:bg-navy-900 file:px-4 file:py-2 file:text-white" /></label>
        <label className="block sm:col-span-2"><span className="text-sm font-medium">Certificates <span className="font-normal text-slate">(PDF or image, up to 5 MB each, optional)</span></span>
          <input type="file" name="certs" multiple accept=".pdf,.jpg,.jpeg,.png" className="mt-2 block w-full rounded-[3px] border border-dashed border-ink/25 bg-white p-4 text-sm file:mr-4 file:rounded-full file:border-0 file:bg-navy-900 file:px-4 file:py-2 file:text-white" /></label>
      </>)}
      <label className="flex items-start gap-3 text-sm text-slate sm:col-span-2">
        <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-navy-900" />
        {kind === "crew" ? "I consent to MAREX storing my CV and certificates privately for recruitment, as set out in the privacy notice." : "I agree that MAREX may use these details to reply to me."}
      </label>
      {state === "err" && <p role="alert" className="text-sm text-red-700 sm:col-span-2">That didn&apos;t go through. Please try again.</p>}
      <div className="sm:col-span-2"><button disabled={state === "busy"} className="btn btn-dark min-w-44">{state === "busy" ? "Sending…" : kind === "crew" ? "Submit application" : "Send message"}</button></div>
    </form>
  );
}
