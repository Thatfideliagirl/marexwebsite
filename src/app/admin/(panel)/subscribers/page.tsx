import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/server/session";
import { getSubscribers, getTemplates } from "@/lib/server/admin-data";
import { Composer, CopyAll } from "../../_ui/Composer";
import { PageHead, Pill, Empty, fmtDate, fmtNum, clock } from "../../_ui/ui";
import { Icon } from "../../_ui/icons";
import { subscriberOp, sendBroadcast } from "../../actions";

export const metadata: Metadata = { title: "Subscribers" };
const PER = 50;

export default async function Subscribers({ searchParams }: PageProps<"/admin/subscribers">) {
  const me = await requireAdmin();
  const sp = await searchParams;
  const [all, templates] = await Promise.all([getSubscribers(), getTemplates()]);
  const q = typeof sp.q === "string" ? sp.q.toLowerCase() : "", show = sp.show === "unsubscribed" ? "unsubscribed" : sp.show === "all" ? "all" : "active";
  const list = all.filter((s) => (show === "all" || s.status === show) && (!q || s.email.includes(q)));
  const page = Math.max(1, Number(sp.page) || 1), pages = Math.max(1, Math.ceil(list.length / PER));
  const now = clock(), active = all.filter((s) => s.status === "active");
  const month = active.filter((s) => +new Date(s.created_at) > now - 30 * 86400000).length;
  const link = (p: Record<string, string | number>) => "?" + new URLSearchParams(Object.entries({ q, show, page: 1, ...p }).filter(([, v]) => v !== "").map(([k, v]) => [k, String(v)]));
  return (
    <>
      <PageHead kicker="Audience" title="Subscribers" sub="People who signed up for news by email on the website."
        actions={<><Link href="?write=1#write" className="abtn abtn-primary"><Icon name="mail" className="size-[18px]" />Email subscribers</Link><a href="/admin/export/subscribers" className="abtn abtn-line"><Icon name="download" className="size-[18px]" />Download list (CSV)</a></>} />
      {sp.write && (
        <section id="write" className="card mb-4 scroll-mt-6 p-5 sm:p-7">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div><h2 className="font-display text-lg font-semibold">Email all {fmtNum(active.length)} active subscribers</h2><p className="text-sm text-slate">Each email has an unsubscribe link. Replies come back to the MAREX inbox.</p></div>
            <Link href="?" className="text-sm font-semibold text-slate hover:text-ink">Close</Link>
          </div>
          <Composer templates={templates.filter((t) => t.group === "subscribers")} vars={{ sender: me.name }} to="" action={sendBroadcast} sendLabel={`Send to ${fmtNum(active.length)} people`} confirmText={`Send this email to ${active.length} subscribers now?`}
            note={<div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-[#d5dee7] p-3 text-xs text-slate"><span className="flex-1">Sending by hand instead? Copy the addresses and paste them into Gmail&apos;s <strong>Bcc</strong> box, never &ldquo;To&rdquo;, so people can&apos;t see each other.</span><CopyAll emails={active.map((s) => s.email)} /></div>} />
        </section>
      )}
      <div className="mb-4 grid grid-cols-3 gap-3 sm:gap-4">
        {[["Active", active.length], ["New in 30 days", month], ["Unsubscribed", all.length - active.length]].map(([l, n]) => (
          <div key={l} className="card p-4 sm:p-5"><p className="text-sm text-slate">{l}</p><p className="mt-2 font-display text-[1.7rem] font-semibold leading-none sm:text-[2rem]">{fmtNum(Number(n))}</p></div>
        ))}
      </div>
      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-[#eef2f6] p-4">
          <form className="relative min-w-[220px] flex-1"><input type="hidden" name="show" value={show} /><Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-slate" /><input name="q" defaultValue={q} placeholder="Search email" className="inp !pl-10" /></form>
          <div className="inline-flex rounded-full bg-[#f0f4f7] p-1 text-sm">{(["active", "unsubscribed", "all"] as const).map((s) => <Link key={s} href={link({ show: s })} className={`rounded-full px-3.5 py-1.5 font-semibold capitalize ${show === s ? "bg-white text-ink shadow-sm" : "text-slate"}`}>{s}</Link>)}</div>
        </div>
        {list.length ? (
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[#eef2f6] text-left text-xs font-semibold text-slate"><th className="px-5 py-3 font-semibold">Email</th><th className="hidden px-5 py-3 font-semibold sm:table-cell">Joined</th><th className="px-5 py-3 font-semibold">Status</th><th className="w-0 px-5 py-3"><span className="sr-only">Actions</span></th></tr></thead>
            <tbody className="divide-y divide-[#f0f3f6]">
              {list.slice((page - 1) * PER, page * PER).map((s) => (
                <tr key={s.id} className="row-link">
                  <td className="max-w-0 truncate px-5 py-3 font-medium sm:max-w-none"><a href={`mailto:${s.email}`} className="hover:text-teal-700">{s.email}</a><span className="block text-xs font-normal text-slate sm:hidden">{fmtDate(s.created_at, true)}</span></td>
                  <td className="hidden px-5 py-3 text-slate sm:table-cell">{fmtDate(s.created_at, true)}</td>
                  <td className="px-5 py-3"><Pill tone={s.status === "active" ? "good" : "muted"}>{s.status === "active" ? "Active" : "Unsubscribed"}</Pill></td>
                  <td className="px-3 py-2"><form action={subscriberOp}><input type="hidden" name="id" value={s.id} /><button name="op" value={s.status === "active" ? "unsubscribe" : "resubscribe"} className="abtn abtn-line !min-h-8 !px-3 !text-xs">{s.status === "active" ? "Unsubscribe" : "Resubscribe"}</button></form></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty title="No subscribers here">{q ? "No email matches that search." : "Sign-ups from the website footer appear here."}</Empty>}
        {pages > 1 && <div className="flex items-center justify-between border-t border-[#eef2f6] px-5 py-3 text-sm text-slate"><span>{(page - 1) * PER + 1}–{Math.min(page * PER, list.length)} of {fmtNum(list.length)}</span><span className="flex gap-2">{page > 1 && <Link href={link({ page: page - 1 })} className="abtn abtn-line !min-h-9">Previous</Link>}{page < pages && <Link href={link({ page: page + 1 })} className="abtn abtn-line !min-h-9">Next</Link>}</span></div>}
      </section>
    </>
  );
}
