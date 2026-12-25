import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/server/session";
import { getTeam, getActivity } from "@/lib/server/admin-data";
import { PageHead, Card, Pill, Avatar, ago, fmtDate, fmtTime, clock } from "../../_ui/ui";
import { Icon } from "../../_ui/icons";
import { ActionForm, Submit, CopyLink } from "../../_ui/forms";
import { headers } from "next/headers";
import { inviteMember, memberOp } from "../../actions";

export const metadata: Metadata = { title: "Team" };

export default async function Team({ searchParams }: PageProps<"/admin/team">) {
  const me = await requireAdmin(true);
  const sp = await searchParams;
  const who = typeof sp.who === "string" ? sp.who : undefined;
  const [team, activity] = await Promise.all([getTeam(), getActivity(80, who)]);
  const now = clock();
  const h = await headers();
  const signIn = `${process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`}/admin`;
  const byDay = new Map<string, typeof activity>();
  for (const a of activity) { const k = fmtDate(a.created_at, true); (byDay.get(k) ?? byDay.set(k, []).get(k)!).push(a); }
  return (
    <>
      <PageHead kicker="Owners only" title="Team" sub="Everyone who can sign in to this admin, what they can do, and what they've done." />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card title={`${team.length} ${team.length === 1 ? "person" : "people"}`} pad={false}>
          <ul className="divide-y divide-[#eef2f6] pt-2">
            {team.map((m, i) => (
              <li key={m.user_id}>
                <details className="group">
                  <summary className="row-link flex cursor-pointer list-none items-center gap-4 px-5 py-4 sm:px-6 [&::-webkit-details-marker]:hidden">
                    <Avatar name={m.name ?? m.email ?? "?"} size={44} tone={i} />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2"><span className="font-semibold">{m.name ?? m.email}</span>{m.user_id === me.id && <span className="text-xs text-slate">(you)</span>}</span>
                      <span className="block truncate text-sm text-slate">{[m.title, m.email].filter(Boolean).join(" · ")}</span>
                    </span>
                    <span className="hidden text-right sm:block"><Pill tone={m.role === "owner" ? "navy" : "muted"} dot={false}>{m.role === "owner" ? "Owner" : "Editor"}</Pill><span className="mt-1 block text-xs text-slate">{m.last_seen ? `Active ${ago(m.last_seen, now)}` : "Hasn't signed in yet"}</span></span>
                    <Icon name="chev" className="size-5 shrink-0 text-slate transition group-open:rotate-180" />
                  </summary>
                  <div className="bg-[#fafbfd] px-5 pb-5 pt-1 sm:px-6">
                    <ActionForm action={memberOp} className="grid gap-4 sm:grid-cols-3">
                      <input type="hidden" name="id" value={m.user_id} />
                      <div><label className="lbl">Name</label><input name="name" defaultValue={m.name ?? ""} className="inp" /></div>
                      <div><label className="lbl">Job title</label><input name="title" defaultValue={m.title ?? ""} className="inp" /></div>
                      <div><label className="lbl">Access</label><select name="role" defaultValue={m.role} className="inp"><option value="editor">Editor</option><option value="owner">Owner</option></select></div>
                      <div className="flex flex-wrap items-center gap-2 sm:col-span-3">
                        <Submit name="op" value="save">Save</Submit>
                        <Submit name="op" value="reset" className="abtn abtn-line">New sign-in link</Submit>
                        <Link href={`/admin/team?who=${m.user_id}#activity`} className="abtn abtn-line">See activity</Link>
                        {m.user_id !== me.id && <Submit name="op" value="remove" className="abtn abtn-danger ml-auto">Remove access and delete login</Submit>}
                      </div>
                    </ActionForm>
                  </div>
                </details>
              </li>
            ))}
          </ul>
          <div className="mx-5 mb-5 mt-2 grid gap-3 rounded-2xl bg-[#f6f9fb] p-4 text-sm sm:mx-6 sm:grid-cols-2">
            <p><Pill tone="navy" dot={false}>Owner</Pill><span className="mt-1.5 block text-slate">Everything, plus this Team page: add or remove people and see all activity.</span></p>
            <p><Pill dot={false}>Editor</Pill><span className="mt-1.5 block text-slate">Enquiries, crew applications, news, fleet, FAQs, subscribers and site settings.</span></p>
          </div>
        </Card>

        <div className="grid content-start gap-4">
        <Card title="Team sign-in link">
          <p className="mb-3 text-sm text-slate">Everyone signs in here, every time, with their email and password. Share it with new teammates.</p>
          <CopyLink value={signIn} />
        </Card>
        <Card title="Add someone">
          <ActionForm action={inviteMember} className="grid gap-4">
            <div><label className="lbl" htmlFor="iname">Full name</label><input id="iname" name="name" required className="inp" /></div>
            <div><label className="lbl" htmlFor="ititle">Job title</label><input id="ititle" name="title" className="inp" placeholder="e.g. Crewing Officer" /></div>
            <div><label className="lbl" htmlFor="iemail">Work email</label><input id="iemail" name="email" type="email" required className="inp" /></div>
            <fieldset><legend className="lbl">Access</legend>
              <div className="grid grid-cols-2 gap-2">{[["editor", "Editor", "Day-to-day work"], ["owner", "Owner", "Also manages the team"]].map(([v, l, d]) => (
                <label key={v} className="cursor-pointer"><input type="radio" name="role" value={v} defaultChecked={v === "editor"} className="peer sr-only" />
                  <span className="block rounded-xl border border-[#dfe6ed] p-3 transition peer-checked:border-brand peer-checked:ring-1 peer-checked:ring-brand"><span className="block text-sm font-semibold">{l}</span><span className="text-xs text-slate">{d}</span></span></label>))}</div>
            </fieldset>
            <Submit>Send invite</Submit>
            <p className="text-xs text-slate">They get a one-time link to set their own password (it works once, for 24 hours). After that they sign in with the link above.</p>
          </ActionForm>
        </Card>
        </div>
      </div>

      <section id="activity" className="mt-4 scroll-mt-6">
        <Card title="Activity" action={
          <div className="no-bar flex max-w-[60vw] gap-1.5 overflow-x-auto text-xs">
            <Link href="/admin/team#activity" scroll={false} className={`shrink-0 rounded-full px-3 py-1.5 font-semibold ${!who ? "bg-brand text-white" : "bg-[#f0f4f7] text-slate"}`}>Everyone</Link>
            {team.map((m) => <Link key={m.user_id} href={`/admin/team?who=${m.user_id}#activity`} scroll={false} className={`shrink-0 rounded-full px-3 py-1.5 font-semibold ${who === m.user_id ? "bg-brand text-white" : "bg-[#f0f4f7] text-slate"}`}>{(m.name ?? m.email ?? "").split(" ")[0]}</Link>)}
          </div>}>
          {activity.length ? [...byDay].map(([day, list]) => (
            <div key={day} className="mb-6 last:mb-0">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate">{day}</p>
              <ol className="relative space-y-0 border-l border-[#e3e9ef] pl-6">
                {list.map((a) => (
                  <li key={a.id} className="relative py-2.5">
                    <span className="absolute -left-[29px] top-[15px] size-2.5 rounded-full border-2 border-white bg-teal-500 ring-1 ring-[#cfe0e6]" />
                    <p className="text-sm"><b className="font-semibold">{a.actor}</b> <span className="text-slate">{a.action.charAt(0).toLowerCase() + a.action.slice(1)}</span>{a.target && <> · <span>{a.target}</span></>}</p>
                    <p className="text-xs text-slate">{fmtTime(a.created_at)}</p>
                  </li>
                ))}
              </ol>
            </div>
          )) : <p className="text-sm text-slate">No activity yet.</p>}
        </Card>
      </section>
    </>
  );
}
