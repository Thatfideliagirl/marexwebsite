import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/session";
import { getFaqs, type Faq } from "@/lib/server/admin-data";
import { PageHead, Pill, Toggle } from "../../_ui/ui";
import { Icon } from "../../_ui/icons";
import { ActionForm, Submit, Confirm } from "../../_ui/forms";
import { saveFaq, faqOp, importFaqs } from "../../actions";

export const metadata: Metadata = { title: "FAQs" };
const GROUPS = ["Shipowners & operators", "Seafarers", "Partners"];

export default async function Faqs() {
  await requireAdmin();
  const { rows, fromDb } = await getFaqs();
  const groups = [...new Set([...GROUPS, ...rows.map((r) => r.grp)])];
  return (
    <>
      <PageHead kicker="Website" title="FAQs" sub="The questions on the “Before you set sail” page and the homepage. Use the arrows to change the order." />
      {!fromDb && (
        <div className="card mb-4 flex flex-wrap items-center justify-between gap-4 border-[#e0b85c]/50 bg-[#fffaf0] p-5">
          <p className="max-w-xl text-sm"><b>These are the questions on the website now.</b> Press “Start editing” once to bring them into the admin, then change them freely.</p>
          <form action={importFaqs}><button className="abtn abtn-primary">Start editing</button></form>
        </div>
      )}
      <details className="card group mb-6 overflow-hidden">
        <summary className="flex cursor-pointer list-none items-center gap-3 p-5 font-semibold [&::-webkit-details-marker]:hidden"><span className="grid size-8 place-items-center rounded-full bg-brand text-white"><Icon name="plus" className="size-4" /></span>Add a question</summary>
        <div className="border-t border-[#eef2f6] p-5 sm:p-6"><FaqForm groups={groups} sort={rows.length} /></div>
      </details>
      <div className="space-y-8">
        {groups.filter((g) => rows.some((r) => r.grp === g)).map((g) => (
          <section key={g}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-slate">{g}</h2>
            <ul className="card divide-y divide-[#eef2f6] overflow-hidden">
              {rows.filter((r) => r.grp === g).map((f) => (
                <li key={f.id}>
                  <details className="group/f">
                    <summary className="row-link flex cursor-pointer list-none items-center gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0 flex-1"><span className={`block font-semibold ${f.published ? "" : "text-slate"}`}>{f.question}</span><span className="mt-0.5 line-clamp-1 text-sm text-slate">{f.answer}</span></span>
                      {!f.published && <Pill>Hidden</Pill>}
                      <Icon name="chev" className="size-5 shrink-0 text-slate transition group-open/f:rotate-180" />
                    </summary>
                    <div className="bg-[#fafbfd] px-5 pb-5 pt-2">
                      <FaqForm f={f} groups={groups} sort={f.sort} />
                      {fromDb && (
                        <form action={faqOp} className="mt-3 flex flex-wrap gap-1.5 border-t border-[#eef2f6] pt-3">
                          <input type="hidden" name="id" value={f.id} />
                          <button name="op" value="up" className="abtn abtn-line !min-h-9 !px-3 !text-xs"><Icon name="up" className="size-4" />Move up</button>
                          <button name="op" value="down" className="abtn abtn-line !min-h-9 !px-3 !text-xs"><Icon name="down" className="size-4" />Move down</button>
                          <button name="op" value="toggle" className="abtn abtn-line !min-h-9 !px-3 !text-xs"><Icon name="eye" className="size-4" />{f.published ? "Hide" : "Show"}</button>
                          <Confirm message="Delete this question?" name="op" value="delete" className="abtn abtn-danger !min-h-9 !px-3 !text-xs"><Icon name="trash" className="size-4" />Delete</Confirm>
                        </form>
                      )}
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

function FaqForm({ f, groups, sort }: { f?: Faq; groups: string[]; sort: number }) {
  return (
    <ActionForm action={saveFaq} className="grid gap-4">
      <input type="hidden" name="id" value={f?.id ?? ""} /><input type="hidden" name="sort" value={sort} />
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_240px]">
        <div><label className="lbl">Question</label><input name="question" required defaultValue={f?.question} className="inp" placeholder="e.g. Do you work at Onne?" /></div>
        <div><label className="lbl">Who it&apos;s for</label><select name="grp" defaultValue={f?.grp ?? groups[0]} className="inp">{groups.map((g) => <option key={g}>{g}</option>)}</select></div>
      </div>
      <div><label className="lbl">Answer</label><textarea name="answer" required defaultValue={f?.answer} className="inp !min-h-[100px]" /></div>
      <div className="flex flex-wrap items-center justify-between gap-3"><label className="flex items-center gap-3 text-sm font-semibold"><Toggle name="published" on={f?.published ?? true} />Show on the website</label><Submit>{f ? "Save" : "Add question"}</Submit></div>
    </ActionForm>
  );
}
