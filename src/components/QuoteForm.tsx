"use client";
import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { lines } from "@/config/site";
import { Input, Area, Select, Chips } from "./Field";
import { Vessel } from "./Vessel";
import { submit } from "@/lib/submit";

type Svc = "agency" | "manning" | "logistics" | "general";
const SERVICES: { id: Svc; t: string; d: string; v: "osv" | "crew" | "barge" | "tug" }[] = [
  { id: "agency", t: "Port & Agency", d: "A vessel calling at port", v: "osv" },
  { id: "manning", t: "Crew", d: "Officers, ratings or offshore staff", v: "crew" },
  { id: "logistics", t: "Logistics", d: "Spares, stores or cargo to move", v: "barge" },
  { id: "general", t: "Something else", d: "Tell us in your own words", v: "tug" },
];
const VESSEL_TYPES = ["Offshore supply vessel", "Tanker", "Bulk carrier", "Container ship", "General cargo", "Tug", "Crew boat", "Barge", "Other"];
const STEPS = ["Service", "Details", "You", "Review"];

export function QuoteForm() {
  const qp = useSearchParams().get("service") as Svc | null;
  const [svc, setSvc] = useState<Svc | null>(qp && SERVICES.some((s) => s.id === qp) ? qp : null);
  const [step, setStep] = useState(svc ? 1 : 0);
  const [data, setData] = useState<Record<string, string | string[]>>({});
  const [state, setState] = useState<"idle" | "busy" | "done" | "err">("idle");
  const [ref, setRef] = useState("");
  const form = useRef<HTMLFormElement>(null);

  const capture = () => {
    if (!form.current) return true;
    if (!form.current.reportValidity()) return false;
    const fd = new FormData(form.current); const o: Record<string, string | string[]> = {};
    for (const k of new Set(fd.keys())) { const all = fd.getAll(k).map(String); o[k] = all.length > 1 || k.endsWith("[]") ? all : all[0]; }
    setData((d) => ({ ...d, ...o })); return true;
  };
  const next = () => { if (capture()) setStep((s) => s + 1); };
  async function send() {
    setState("busy");
    const r = await submit("/api/enquiry", { kind: "quote", service: svc, ...data });
    if (r.ok && r.ref) { setRef(r.ref); setState("done"); } else setState("err");
  }
  const line = lines.find((l) => l.slug === svc);

  if (state === "done") return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="py-10">
      <h2 className="display mt-4 text-[clamp(2.2rem,5vw,4rem)]">We have it.</h2>
      <p className="mt-6 max-w-md text-slate">Your reference is <span className="font-mono font-medium text-ink">{ref}</span>. A confirmation is on its way to {String(data.email)}.</p>
    </motion.div>
  );

  return (
    <div>
      {/* progress */}
      <ol className="mb-12 grid grid-cols-4 gap-2">
        {STEPS.map((s, i) => (
          <li key={s}>
            <div className="h-[3px] overflow-hidden rounded bg-ink/10"><motion.div className="h-full bg-navy-900" animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.5 }} /></div>
            <p className={`mt-3 text-sm ${i === step ? "font-semibold text-ink" : "text-slate"}`}>{i + 1}. {s}</p>
          </li>
        ))}
      </ol>
      <AnimatePresence mode="wait">
        <motion.form key={step} ref={form} onSubmit={(e) => { e.preventDefault(); if (step < 3) next(); else send(); }}
          initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}>
          <input name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          {step === 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {SERVICES.map((s) => (
                <button type="button" key={s.id} onClick={() => { setSvc(s.id); setStep(1); }}
                  className={`group relative overflow-hidden rounded-[4px] border p-6 text-left transition hover:border-navy-900 ${svc === s.id ? "border-navy-900 bg-navy-900 text-white" : "border-ink/15 bg-white"}`}>
                  <Vessel kind={s.v} className="mb-6 h-10 w-auto opacity-80 transition-transform duration-500 group-hover:translate-x-2" />
                  <p className="display text-xl">{s.t}</p>
                  <p className={`mt-2 text-sm ${svc === s.id ? "text-fog" : "text-slate"}`}>{s.d}</p>
                </button>
              ))}
            </div>
          )}
          {step === 1 && (
            <div className="grid gap-6 sm:grid-cols-2">
              {svc === "agency" && (<>
                <Input label="Vessel name" name="vessel" defaultValue={data.vessel as string} />
                <Select label="Vessel type" name="vessel_type" options={VESSEL_TYPES} />
                <Input label="IMO number" name="imo" opt inputMode="numeric" />
                <Input label="Port" name="port" placeholder="e.g. Onne" />
                <Input label="ETA" name="eta" type="date" />
                <Input label="ETD" name="etd" type="date" opt />
                <div className="sm:col-span-2"><span className="text-sm font-medium">What do you need?</span><Chips name="needs[]" options={["Port agency", "Husbandry", "Clearance", "Crew change", "Cargo docs", "Consultancy"]} /></div>
              </>)}
              {svc === "manning" && (<>
                <Input label="Rank(s) or roles" name="ranks" placeholder="e.g. Chief Officer, 2 × AB" />
                <Input label="Number of personnel" name="headcount" type="number" min={1} />
                <Select label="Vessel or site type" name="vessel_type" options={[...VESSEL_TYPES, "Onshore site"]} />
                <Input label="Joining date" name="joining" type="date" />
                <Input label="Contract length" name="duration" placeholder="e.g. 3 months" opt />
                <Input label="Joining port / location" name="port" opt />
              </>)}
              {svc === "logistics" && (<>
                <div className="sm:col-span-2"><span className="text-sm font-medium">What are we moving?</span><Chips name="needs[]" options={["Provisions", "Spare parts", "Marine equipment", "General cargo", "Project cargo", "Offshore material"]} /></div>
                <Input label="From" name="origin" placeholder="Supplier, port or city" />
                <Input label="To" name="destination" placeholder="Vessel, quay or site" />
                <Input label="Needed by" name="needed_by" type="date" />
                <Input label="Vessel name" name="vessel" opt />
                <div className="sm:col-span-2"><Area label="Description" name="cargo" placeholder="Items, quantities, weights, sizes" /></div>
              </>)}
              {svc === "general" && <div className="sm:col-span-2"><Area label="What do you need?" name="message" rows={6} /></div>}
            </div>
          )}
          {step === 2 && (
            <div className="grid gap-6 sm:grid-cols-2">
              <Input label="Full name" name="name" autoComplete="name" />
              <Input label="Company" name="company" autoComplete="organization" opt />
              <Input label="Email" name="email" type="email" autoComplete="email" />
              <Input label="Phone / WhatsApp" name="phone" type="tel" autoComplete="tel" />
              <div className="sm:col-span-2"><Area label="Anything else?" name="notes" opt /></div>
              <label className="flex items-start gap-3 text-sm text-slate sm:col-span-2">
                <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-navy-900" />
                I agree that MAREX may use these details to respond to this request, as set out in the <a href="/privacy" className="underline">privacy notice</a>.
              </label>
            </div>
          )}
          {step === 3 && (
            <dl className="divide-y divide-ink/10 border-y border-ink/10">
              {[["Service", line?.title ?? "General enquiry"], ...Object.entries(data).filter(([k]) => !["consent", "company_website"].includes(k) && data[k]).map(([k, v]) => [k.replace("[]", "").replace("_", " "), Array.isArray(v) ? v.join(", ") : v])].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[9rem_1fr] gap-4 py-4 text-sm"><dt className="capitalize text-slate">{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          )}
          {state === "err" && <p role="alert" className="mt-6 text-sm text-red-700">That didn&apos;t go through. Check your connection and try again.</p>}
          {step > 0 && (
            <div className="mt-10 flex items-center justify-between">
              <button type="button" onClick={() => setStep((s) => s - 1)} className="min-h-11 px-1 font-medium text-slate hover:text-ink">← Back</button>
              <button disabled={state === "busy"} className="btn btn-dark min-w-44">
                {step < 3 ? "Continue →" : state === "busy" ? "Sending…" : "Send request"}
              </button>
            </div>
          )}
        </motion.form>
      </AnimatePresence>
    </div>
  );
}
