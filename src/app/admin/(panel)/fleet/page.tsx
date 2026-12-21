import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/session";
import { getFleet, type Fleet } from "@/lib/server/admin-data";
import { PageHead, Pill, Toggle } from "../../_ui/ui";
import { Icon } from "../../_ui/icons";
import { ActionForm, Submit, PhotoPick, Confirm } from "../../_ui/forms";
import { saveFleet, fleetOp } from "../../actions";

export const metadata: Metadata = { title: "Fleet" };

export default async function FleetAdmin() {
  await requireAdmin();
  const { rows, fromDb } = await getFleet();
  return (
    <>
      <PageHead kicker="Website" title="Fleet" sub="The vessels on the Fleet page and the homepage. Use your own photos: a wide shot, in daylight, works best." />
      {!fromDb && (
        <div className="card mb-4 flex flex-wrap items-center justify-between gap-4 border-[#e0b85c]/50 bg-[#fffaf0] p-5">
          <p className="max-w-xl text-sm"><b>This is the fleet on the website now.</b> Press “Start editing” once to bring it into the admin.</p>
          <form action={fleetOp}><button name="op" value="import" className="abtn abtn-primary">Start editing</button></form>
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {rows.map((f) => <VesselCard key={f.id} f={f} editable={fromDb} />)}
        {fromDb && <VesselCard f={null} editable sort={rows.length} />}
      </div>
    </>
  );
}

function VesselCard({ f, editable, sort = 0 }: { f: Fleet | null; editable: boolean; sort?: number }) {
  if (!f) return (
    <details className="card group overflow-hidden !border-dashed !border-[#c5d3df] !bg-white/60">
      <summary className="grid h-full min-h-[200px] cursor-pointer list-none place-items-center p-6 text-center [&::-webkit-details-marker]:hidden group-open:min-h-0 group-open:place-items-start">
        <span className="flex items-center gap-3 font-semibold"><span className="grid size-10 place-items-center rounded-full bg-brand text-white"><Icon name="plus" className="size-5" /></span>Add a vessel</span>
      </summary>
      <div className="border-t border-[#eef2f6] p-5"><Fields f={null} sort={sort} /></div>
    </details>
  );
  return (
    <article className="card overflow-hidden">
      {editable ? <Fields f={f} sort={f.sort} /> : (
        <><img src={f.image_url ?? ""} alt="" className="aspect-[16/10] w-full object-cover" /><div className="p-5"><p className="text-xs font-semibold uppercase tracking-[0.12em] text-teal-700">{f.type}</p><h2 className="mt-1 text-lg font-semibold">{f.name}</h2><p className="mt-1 text-sm text-slate">{f.summary}</p></div></>
      )}
    </article>
  );
}

function Fields({ f, sort }: { f: Fleet | null; sort: number }) {
  return (
    <>
      <ActionForm action={saveFleet} className="grid gap-4" noticeClass={f ? "-mt-4 px-5 pb-5" : ""}>
        <input type="hidden" name="id" value={f?.id ?? ""} /><input type="hidden" name="image_url" value={f?.image_url ?? ""} /><input type="hidden" name="sort" value={sort} />
        <div className={f ? "-mx-px -mt-px" : ""}><PhotoPick name="photo" current={f?.image_url ?? null} label={f?.image_url ? "Change photo" : "Add a photo"} aspect="aspect-[16/10]" /></div>
        <div className={`grid gap-4 ${f ? "px-5" : ""}`}>
          <div className="flex items-center justify-between gap-3">{f && !f.published ? <Pill>Hidden</Pill> : <span />}<label className="flex items-center gap-2.5 text-sm font-semibold"><Toggle name="published" on={f?.published ?? true} />On website</label></div>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_150px]">
            <div><label className="lbl">Name</label><input name="name" required defaultValue={f?.name} className="inp" placeholder="e.g. Crew boats" /></div>
            <div><label className="lbl">Type</label><input name="type" defaultValue={f?.type ?? ""} className="inp" placeholder="e.g. OSV" /></div>
          </div>
          <div><label className="lbl">One-line description</label><input name="summary" defaultValue={f?.summary ?? ""} className="inp" /></div>
          <div><label className="lbl">What it&apos;s used for <span className="font-normal text-slate">· one per line</span></label><textarea name="uses" defaultValue={f?.uses.join("\n")} className="inp !min-h-[104px]" /></div>
        </div>
        <div className={`flex items-center justify-between gap-2 ${f ? "px-5 pb-5" : ""}`}>
          {f ? <Confirm message={`Remove ${f.name} from the website?`} name="op" value="delete" formAction={fleetOp} className="abtn abtn-danger"><Icon name="trash" className="size-[18px]" />Remove</Confirm> : <span />}
          <Submit>{f ? "Save" : "Add vessel"}</Submit>
        </div>
      </ActionForm>
    </>
  );
}
