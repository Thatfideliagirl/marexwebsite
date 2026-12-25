import Link from "next/link";
import type { Enquiry } from "@/lib/server/admin-data";
import type { Template } from "@/lib/server/admin-data";
import { updateEnquiry, deleteEnquiry, sendReply } from "../actions";
import { ActionForm, Submit, Confirm } from "./forms";
import { Composer, HandSend } from "./Composer";
import { Avatar, Pill, Empty, STATUS, SERVICE, ago, fmtDate, fmtTime, clock } from "./ui";
import { Icon } from "./icons";
import { PdfView } from "./PdfView";

// Shared by Enquiries and Crew applications: a filtered list, and the open item beside it.

type Props = { base: string; items: Enquiry[]; open: Enquiry | null; statuses: string[]; sp: Record<string, string | string[] | undefined>; crew?: boolean; doc?: number; templates?: Template[]; sender?: string };
const str = (v: unknown) => (typeof v === "string" ? v : "");
export const human = (k: string) => (k.charAt(0).toUpperCase() + k.slice(1)).replace(/_/g, " ").replace(/\bEta\b/, "ETA").replace(/\bEtd\b/, "ETD").replace(/\bStcw\b/i, "STCW").replace(/^Sea time$/, "Sea time / Experience");

export function Inbox({ base, items, open, statuses, sp, crew, doc = 0, templates = [], sender = "" }: Props) {
  const status = str(sp.status), type = str(sp.type), q = str(sp.q).toLowerCase();
  const list = items.filter((e) => (!status || e.status === status) && (!type || e.kind === type) &&
    (!q || [e.name, e.email, e.ref, e.company, String(e.details.rank ?? "")].some((x) => x?.toLowerCase().includes(q))));
  const link = (p: Record<string, string>) => { const u = new URLSearchParams(Object.entries({ status, type, q, ...p }).filter(([, v]) => v) as [string, string][]); return `${base}${u.size ? `?${u}` : ""}`; };
  const count = (s: string) => items.filter((e) => e.status === s).length;
  const now = clock();
  return (
    <div>
      {open ? <Detail e={open} back={link({})} crew={crew} doc={doc} docLink={(d) => link({ id: open.id, doc: String(d) })} templates={templates} sender={sender} /> : (
      <section className="card flex min-h-[460px] flex-col overflow-hidden">
        <div className="space-y-3 border-b border-[#eef2f6] p-4">
          <form action={base} className="relative">
            {status && <input type="hidden" name="status" value={status} />}{type && <input type="hidden" name="type" value={type} />}
            <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-slate" />
            <input name="q" defaultValue={q} placeholder={crew ? "Search name, rank or reference" : "Search name, company or reference"} className="inp !pl-10" />
          </form>
          <div className="flex flex-wrap gap-1.5">
            <Chip href={link({ status: "" })} on={!status}>All <span className="opacity-60">{items.length}</span></Chip>
            {statuses.map((s) => <Chip key={s} href={link({ status: s })} on={status === s}>{STATUS[s].label} <span className="opacity-60">{count(s)}</span></Chip>)}
          </div>
          {!crew && <div className="flex gap-1.5 text-xs">{[["", "All types"], ["quote", "Quotes"], ["contact", "Messages"]].map(([v, l]) => <Link key={v} href={link({ type: v })} className={`rounded-lg px-2.5 py-1 font-semibold ${type === v ? "bg-[#e7eef4] text-ink" : "text-slate hover:text-ink"}`}>{l}</Link>)}</div>}
        </div>
        {list.length ? (
          <ul className="flex-1 divide-y divide-[#eef2f6] overflow-y-auto">
            {list.map((e, i) => {
              const on = false;
              return (
                <li key={e.id}>
                  <Link href={link({ id: e.id })} className={`row-link relative flex gap-3 px-4 py-4 sm:px-6 ${on ? "!bg-[#eef5f8]" : ""}`}>
                    {on && <span className="absolute inset-y-0 left-0 w-[3px] bg-brand" />}
                    <Avatar name={e.name} size={38} tone={i} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2"><span className={`truncate text-[0.93rem] ${e.status === "new" ? "font-bold" : "font-semibold"}`}>{e.name}</span><span className="shrink-0 text-xs text-slate">{ago(e.created_at, now)}</span></span>
                      <span className="block truncate text-[0.82rem] text-slate">{crew ? [e.details.rank ?? "Crew", e.details.sea_time].filter(Boolean).join(" · ") : `${e.kind === "quote" ? `Quote · ${SERVICE[e.service ?? "general"]}` : "Message"}${e.company ? ` · ${e.company}` : ""}`}</span>
                      {e.message && <span className="mt-1 hidden truncate text-[0.82rem] text-slate/80 sm:block">{e.message}</span>}
                      <span className="mt-1.5 flex items-center gap-2"><Pill tone={STATUS[e.status]?.tone}>{STATUS[e.status]?.label ?? e.status}</Pill>{crew && <span className="inline-flex items-center gap-1 text-xs text-slate"><Icon name="file" className="size-3.5" />{e.files.length} {e.files.length === 1 ? "file" : "files"}</span>}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : <Empty title="Nothing here">{q ? "No match for that search." : "New ones will appear here the moment they're sent."}</Empty>}
      </section>)}
    </div>
  );
}

function Chip({ href, on, children }: { href: string; on: boolean; children: React.ReactNode }) {
  return <Link href={href} scroll={false} className={`shrink-0 rounded-full px-3 py-1.5 text-[0.8rem] font-semibold transition ${on ? "bg-brand text-white" : "bg-[#f0f4f7] text-slate hover:text-ink"}`}>{children}</Link>;
}

function Detail({ e, back, crew, doc, docLink, templates, sender }: { e: Enquiry; back: string; crew?: boolean; doc: number; docLink: (d: number) => string; templates: Template[]; sender: string }) {
  const digits = (e.phone ?? "").replace(/\D/g, "");
  const vars = { first_name: e.name.split(" ")[0], name: e.name, ref: e.ref, company: e.company ?? "", service: SERVICE[e.service ?? "general"] ?? "your request", rank: String(e.details.rank ?? "crew"), sender };
  const details = Object.entries(e.details).filter(([k, v]) => !k.startsWith("_") && v !== "" && v != null);
  const label = crew ? "crew application" : e.kind === "quote" ? "quote request" : "message";
  const thanks = { subject: `We have your ${label} (${e.ref})`, body: `Dear ${e.name.split(" ")[0]},\n\nThank you for your ${label}. Your reference is ${e.ref}. Keep it handy if you contact us about this.\n\nSomeone from MAREX will reply shortly.\n\nKind regards,\n${sender}\nMAREX · Marine Experts Shipping Company Ltd` };
  const statuses = crew ? ["new", "shortlisted", "contacted", "not_suitable"] : ["new", "in_progress", "answered", "closed", "spam"];
  const file = e.files[doc] ?? e.files[0];
  return (
    <section className="card overflow-hidden">
      <div className="border-b border-[#eef2f6] p-5 sm:p-7">
        <Link href={back} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate hover:text-ink"><Icon name="back" className="size-4" />Back to {crew ? "applications" : "inbox"}</Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <Avatar name={e.name} size={52} />
            <div className="min-w-0">
              <h2 className="truncate text-[1.45rem] font-semibold leading-tight">{e.name}</h2>
              <p className="mt-0.5 text-sm text-slate">{crew ? [e.details.rank ?? "Crew", e.details.sea_time].filter(Boolean).join(" · ") : [e.kind === "quote" ? `Quote · ${SERVICE[e.service ?? "general"]}` : "Message", e.company].filter(Boolean).join(" · ")}</p>
            </div>
          </div>
          <Pill tone={STATUS[e.status]?.tone}>{STATUS[e.status]?.label}</Pill>
        </div>
        <p className="mt-4 text-xs text-slate">Ref <span className="font-mono font-semibold text-ink">{e.ref}</span> · received {fmtDate(e.created_at, true)} at {fmtTime(e.created_at)}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <a href="#reply" className="abtn abtn-primary"><Icon name="mail" className="size-[18px]" />Reply by email</a>
          {digits && <a href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer" className="abtn abtn-line"><Icon name="whatsapp" className="size-[18px]" />WhatsApp</a>}
          {e.phone && <a href={`tel:${e.phone.replace(/\s/g, "")}`} className="abtn abtn-line"><Icon name="phone" className="size-[18px]" />Call</a>}
        </div>
      </div>

      {e.details._thanks === "not_sent" && (
        <div className="flex flex-wrap items-center gap-3 border-b border-[#f3e3b5] bg-[#fdf6e3] px-5 py-4 text-sm sm:px-7">
          <span className="min-w-[220px] flex-1"><strong>The automatic thank-you email didn&apos;t send</strong> (the daily email limit was reached). Send it yourself; the message is already written.</span>
          <HandSend to={e.email} subject={thanks.subject} body={thanks.body} />
        </div>
      )}
      <div className="grid gap-0 2xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-7 p-5 sm:p-7">
          {e.message && <div><h3 className="text-sm font-semibold text-slate">{crew ? "About them" : "Their message"}</h3><p className="mt-2 whitespace-pre-line text-[0.98rem] leading-relaxed">{e.message}</p></div>}
          <div>
            <h3 className="text-sm font-semibold text-slate">Details</h3>
            <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              <Row k="Email" v={<a href={`mailto:${e.email}`} className="text-teal-700 hover:underline">{e.email}</a>} />
              {e.phone && <Row k="Phone" v={e.phone} />}
              {details.map(([k, v]) => <Row key={k} k={human(k)} v={Array.isArray(v) ? v.join(", ") : String(v)} />)}
            </dl>
          </div>
          {crew && (
            <div>
              <h3 className="text-sm font-semibold text-slate">Documents</h3>
              {e.files.length ? (
                <>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {e.files.map((f, i) => {
                      const name = f.split("/").pop()!.replace(/^\d+-/, "");
                      return <Link key={f} href={docLink(i)} scroll={false} className={`inline-flex max-w-full items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition ${f === file ? "border-brand bg-brand text-white" : "border-[#dfe6ed] hover:border-[#9fb0c2]"}`}><Icon name="file" className="size-4 shrink-0" /><span className="truncate">{name}</span></Link>;
                    })}
                  </div>
                  <Preview path={file} />
                </>
              ) : <p className="mt-2 text-sm text-slate">No files attached.</p>}
            </div>
          )}
          <div id="reply" className="scroll-mt-6 rounded-2xl border border-[#e3e9ef] p-5 sm:p-6">
            <h3 className="font-semibold">Reply to {e.name.split(" ")[0]}</h3>
            <p className="mb-5 mt-1 text-sm text-slate">Goes to {e.email} from the MAREX address. Their reply comes back to the MAREX inbox.</p>
            <Composer key={e.id} templates={templates.filter((t) => t.group === (crew ? "crew" : "enquiry"))} vars={vars} to={e.email} action={sendReply} hidden={{ id: e.id, ...(crew ? { crew: "1" } : {}) }} sendLabel="Send reply" />
          </div>
        </div>
        <aside className="border-t border-[#eef2f6] bg-[#fafbfd] p-5 sm:p-7 2xl:border-l 2xl:border-t-0">
          <h3 className="font-semibold">Manage</h3>
          <ActionForm key={e.id} action={updateEnquiry} className="mt-4">
            <input type="hidden" name="id" value={e.id} />
            <fieldset><legend className="lbl">Status</legend>
              <div className="flex flex-wrap gap-1.5">{statuses.map((s) => (
                <label key={s} className="cursor-pointer"><input type="radio" name="status" value={s} defaultChecked={e.status === s} className="peer sr-only" />
                  <span className="inline-block rounded-full border border-[#dfe6ed] bg-white px-3 py-1.5 text-[0.8rem] font-semibold text-slate transition peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-teal-500">{STATUS[s].label}</span></label>))}</div>
            </fieldset>
            <label className="lbl mt-5" htmlFor="notes">Private notes</label>
            <textarea id="notes" name="notes" defaultValue={e.admin_notes ?? ""} placeholder="Only the MAREX team sees this." className="inp" />
            <div className="mt-4"><Submit /></div>
          </ActionForm>
          <p className="mt-6 text-xs leading-relaxed text-slate">Status and notes are for the team only. The person never sees them.</p>
          <form action={deleteEnquiry} className="mt-6 border-t border-[#eef2f6] pt-5"><input type="hidden" name="id" value={e.id} /><Confirm message={`Delete ${crew ? "this application and its documents" : "this enquiry"} for good?`} className="abtn abtn-danger w-full"><Icon name="trash" className="size-[18px]" />Delete</Confirm></form>
        </aside>
      </div>
    </section>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return <div className="min-w-0 border-b border-[#f0f3f6] pb-2.5"><dt className="text-xs text-slate">{k}</dt><dd className="mt-0.5 break-words text-[0.93rem] font-medium">{v}</dd></div>;
}

function Preview({ path }: { path: string }) {
  const src = `/admin/file?path=${encodeURIComponent(path)}`;
  const ext = path.split(".").pop()!.toLowerCase();
  return (
    <div className="mt-3 overflow-hidden rounded-2xl border border-[#dfe6ed] bg-[#eef2f6]">
      <div className="flex items-center justify-between gap-3 border-b border-[#dfe6ed] bg-white px-4 py-2.5 text-sm">
        <span className="truncate font-semibold">{path.split("/").pop()!.replace(/^\d+-/, "")}</span>
        <span className="flex shrink-0 gap-1"><a href={src} target="_blank" className="abtn abtn-line !min-h-8 !px-3 !text-xs"><Icon name="eye" className="size-4" />Open</a><a href={`${src}&dl=1`} className="abtn abtn-line !min-h-8 !px-3 !text-xs"><Icon name="download" className="size-4" />Download</a></span>
      </div>
      {["png", "jpg", "jpeg"].includes(ext) ? <img src={src} alt="Uploaded document" className="mx-auto max-h-[620px] w-auto" />
        : ext === "pdf" ? <PdfView key={src} src={src} />
        : <p className="p-8 text-center text-sm text-slate">Word files can&apos;t be shown here. Use Download to open it.</p>}
    </div>
  );
}
