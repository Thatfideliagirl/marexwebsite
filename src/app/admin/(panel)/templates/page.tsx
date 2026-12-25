import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/server/session";
import { getTemplates, getMailPrefs, type Template } from "@/lib/server/admin-data";
import { PageHead, Toggle } from "../../_ui/ui";
import { Icon } from "../../_ui/icons";
import { ActionForm, Submit, Confirm } from "../../_ui/forms";
import { saveTemplate, deleteTemplate, saveMailPrefs } from "../../actions";
import { TemplateCopy } from "./TemplateCopy";

export const metadata: Metadata = { title: "Email templates" };
const GROUPS: [Template["group"], string, string][] = [
  ["enquiry", "Quotes & messages", "Used from an enquiry's Reply box."],
  ["crew", "Crew applications", "Used from an application's Reply box."],
  ["subscribers", "Subscribers", "Used when emailing everyone on the Subscribers page."],
];
const TAGS = "{first_name} {name} {ref} {company} {service} {rank} {sender}";

export default async function Templates({ searchParams }: PageProps<"/admin/templates">) {
  const me = await requireAdmin();
  const sp = await searchParams;
  const [list, prefs] = await Promise.all([getTemplates(), getMailPrefs()]);
  const edit = typeof sp.edit === "string" ? (sp.edit === "new" ? "new" : list.find((t) => t.id === sp.edit) ?? null) : null;
  if (edit) return <Editor t={edit === "new" ? null : edit} group={typeof sp.group === "string" ? sp.group : "enquiry"} />;
  return (
    <>
      <PageHead kicker="Email" title="Email templates" sub="Ready-made replies. Use them from an enquiry, an application or the Subscribers page, or copy one into Gmail."
        actions={<Link href="/admin/templates?edit=new" className="abtn abtn-primary"><Icon name="plus" className="size-[18px]" />New template</Link>} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-8">
          {GROUPS.map(([g, title, sub]) => {
            const items = list.filter((t) => t.group === g);
            return (
              <section key={g}>
                <div className="mb-3 flex items-end justify-between gap-3"><div><h2 className="font-display text-lg font-semibold">{title}</h2><p className="text-sm text-slate">{sub}</p></div><Link href={`/admin/templates?edit=new&group=${g}`} className="text-sm font-semibold text-teal-700 hover:underline">Add</Link></div>
                <div className="grid gap-3 md:grid-cols-2">
                  {items.map((t) => (
                    <article key={t.id} className="card flex flex-col p-5">
                      <p className="font-semibold">{t.name}</p>
                      <p className="mt-1 truncate text-sm text-slate">Subject: {t.subject}</p>
                      <p className="mt-3 line-clamp-4 flex-1 whitespace-pre-line text-sm leading-relaxed text-slate/90">{t.body}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <TemplateCopy subject={t.subject} body={t.body} sender={me.name} />
                        <Link href={`/admin/templates?edit=${t.id}`} className="abtn abtn-line !min-h-9 !px-3 !text-sm">Edit</Link>
                      </div>
                    </article>
                  ))}
                  {!items.length && <p className="card p-5 text-sm text-slate">No templates here yet.</p>}
                </div>
              </section>
            );
          })}
        </div>

        <aside className="space-y-4">
          <ActionForm action={saveMailPrefs} className="card space-y-4 p-5">
            <h2 className="font-semibold">Automatic emails</h2>
            <p className="text-sm text-slate">The website sends these by itself when someone uses a form.</p>
            <label className="flex items-center justify-between gap-3"><span><span className="block text-sm font-semibold">New enquiry alert to MAREX</span><span className="text-xs text-slate">A copy of each new enquiry, application or quote, sent to the MAREX inbox.</span></span><Toggle name="alert" on={prefs.alert} /></label>
            <label className="flex items-center justify-between gap-3"><span><span className="block text-sm font-semibold">Thank-you email to the sender</span><span className="text-xs text-slate">&ldquo;We have your quote request&rdquo;, with their reference number.</span></span><Toggle name="thanks" on={prefs.thanks} /></label>
            <Submit />
          </ActionForm>
          <div className="card p-5 text-sm leading-relaxed text-slate">
            <h2 className="mb-2 font-semibold text-ink">Daily email allowance</h2>
            <p>On the free email plan the website can send <strong className="text-ink">100 emails a day</strong> (3,000 a month). Each enquiry uses up to 2: the alert and the thank-you.</p>
            <p className="mt-2">To save emails, switch the alert off (enquiries still appear here in the admin), leave &ldquo;Send a copy&rdquo; unticked, or use <strong className="text-ink">Open in Gmail</strong> and <strong className="text-ink">Copy</strong>, which don&apos;t count.</p>
          </div>
          <div className="card p-5 text-sm text-slate">
            <h2 className="mb-2 font-semibold text-ink">Fill-in words</h2>
            <p>These are replaced automatically when a template is used: <span className="font-mono text-xs text-ink">{TAGS}</span></p>
          </div>
        </aside>
      </div>
    </>
  );
}

function Editor({ t, group }: { t: Template | null; group: string }) {
  return (
    <>
      <Link href="/admin/templates" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate hover:text-ink"><Icon name="back" className="size-4" />All templates</Link>
      <PageHead kicker={t ? "Edit template" : "New template"} title={t?.name ?? "Write a template"} />
      <ActionForm action={saveTemplate} className="card max-w-3xl space-y-5 p-5 sm:p-7">
        <input type="hidden" name="id" value={t?.id ?? ""} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="lbl" htmlFor="name">Template name</label><input id="name" name="name" required defaultValue={t?.name} className="inp" placeholder="e.g. Quote: vessel details needed" /></div>
          <div><label className="lbl" htmlFor="group">Used for</label><select id="group" name="group" defaultValue={t?.group ?? group} className="inp">{GROUPS.map(([g, l]) => <option key={g} value={g}>{l}</option>)}</select></div>
        </div>
        <div><label className="lbl" htmlFor="subject">Email subject</label><input id="subject" name="subject" required defaultValue={t?.subject} className="inp" /></div>
        <div><label className="lbl" htmlFor="body">Message</label><textarea id="body" name="body" required defaultValue={t?.body} className="inp !min-h-[320px] leading-relaxed" /><p className="mt-1.5 text-xs text-slate">Fill-in words: <span className="font-mono">{TAGS}</span>. Put anything the sender must write each time in [square brackets]; the admin won&apos;t send until it&apos;s replaced.</p></div>
        <Submit>Save template</Submit>
      </ActionForm>
      {t && <form action={deleteTemplate} className="mt-4 max-w-3xl"><input type="hidden" name="id" value={t.id} /><Confirm message="Delete this template?" className="abtn abtn-danger"><Icon name="trash" className="size-[18px]" />Delete template</Confirm></form>}
    </>
  );
}
