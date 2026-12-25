import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/server/session";
import { getNews, getSubscribers, newsState, type News } from "@/lib/server/admin-data";
import { PageHead, Pill, Empty, Toggle, fmtDate, fmtNum, clock } from "../../_ui/ui";
import { Icon } from "../../_ui/icons";
import { ActionForm, Submit, PhotoPick, Confirm } from "../../_ui/forms";
import { saveNews, deleteNews, newsOp } from "../../actions";

export const metadata: Metadata = { title: "News" };
const DURATIONS = [["0", "Until I take it down"], ["7", "1 week"], ["14", "2 weeks"], ["30", "1 month"], ["60", "2 months"], ["90", "3 months"]];

export default async function NewsAdmin({ searchParams }: PageProps<"/admin/news">) {
  await requireAdmin();
  const sp = await searchParams;
  const [posts, subs] = await Promise.all([getNews(), getSubscribers()]);
  const active = subs.filter((s) => s.status === "active").length;
  const edit = typeof sp.edit === "string" ? (sp.edit === "new" ? "new" : posts.find((p) => p.id === sp.edit) ?? null) : null;
  if (edit) return <Editor post={edit === "new" ? null : edit} subscribers={active} />;
  const now = clock();
  return (
    <>
      <PageHead kicker="Website" title="News" sub="Notices and updates on the News page. Set how long each one stays up; it comes down by itself."
        actions={<Link href="/admin/news?edit=new" className="abtn abtn-primary"><Icon name="plus" className="size-[18px]" />New post</Link>} />
      {posts.length ? (
        <div className="grid gap-3">
          {posts.map((p) => {
            const st = newsState(p, now);
            return (
              <div key={p.id} className="card flex flex-wrap items-center gap-3 p-3 pr-4 sm:flex-nowrap">
              <Link href={`/admin/news?edit=${p.id}`} className="row-link group flex min-w-0 flex-1 items-center gap-4 rounded-xl sm:gap-5">
                <span className="relative block aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-xl bg-[#e9eef3] sm:w-36">{p.cover_url ? <img src={p.cover_url} alt="" className="size-full object-cover" /> : <Icon name="news" className="absolute inset-0 m-auto size-6 text-[#9fb0c2]" />}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2"><Pill tone={st.tone}>{st.label}</Pill>{p.pinned && <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8a5f00]"><Icon name="pin" className="size-3.5" />Pinned</span>}{p.notified_at && <span className="inline-flex items-center gap-1 text-xs text-slate"><Icon name="mail" className="size-3.5" />Emailed</span>}</span>
                  <span className="mt-1.5 block truncate font-display text-[1.05rem] font-semibold">{p.title}</span>
                  <span className="mt-0.5 block text-sm text-slate">{when(p, st.end, now)}</span>
                </span>
              </Link>
              <form action={newsOp} className="flex w-full shrink-0 gap-2 sm:w-auto"><input type="hidden" name="id" value={p.id} />
                <button name="op" value="toggle" className="abtn abtn-line !min-h-9 !px-3 !text-sm">{p.published ? "Take down" : "Put live"}</button>
                <Confirm name="op" value="delete" message="Delete this post for good?" className="abtn abtn-danger !min-h-9 !px-3 !text-sm"><Icon name="trash" className="size-4" />Delete</Confirm>
              </form>
              </div>
            );
          })}
        </div>
      ) : <div className="card"><Empty title="No news yet">Post a notice, holiday hours, a new vessel or a recruitment drive.</Empty></div>}
    </>
  );
}

function when(p: News, end: number | null, now: number) {
  const start = +new Date(p.publish_at);
  if (!p.published) return "Draft · not on the website";
  if (start > now) return `Goes live ${fmtDate(start, true)}${end ? ` · shows until ${fmtDate(end, true)}` : ""}`;
  if (end && end <= now) return `Came down ${fmtDate(end, true)}`;
  return `Live since ${fmtDate(start)} · ${end ? `comes down ${fmtDate(end, true)} (${Math.ceil((end - now) / 86400000)} days left)` : "stays up until you take it down"}`;
}

function Editor({ post, subscribers }: { post: News | null; subscribers: number }) {
  const local = (d: string) => new Date(+new Date(d) + 3600000).toISOString().slice(0, 16);
  const days = String(post?.display_days ?? 0);
  return (
    <>
      <Link href="/admin/news" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate hover:text-ink"><Icon name="back" className="size-4" />All news</Link>
      <PageHead kicker={post ? "Edit post" : "New post"} title={post?.title ?? "Write a news post"} />
      <ActionForm action={saveNews} className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <input type="hidden" name="id" value={post?.id ?? ""} /><input type="hidden" name="cover_url" value={post?.cover_url ?? ""} />
        <div className="card space-y-5 p-5 sm:p-7">
          <div><label className="lbl" htmlFor="title">Title</label><input id="title" name="title" required defaultValue={post?.title} className="inp !text-lg !font-semibold" placeholder="e.g. Port and office hours over the holidays" /></div>
          <div><label className="lbl" htmlFor="summary">Short summary</label><input id="summary" name="summary" defaultValue={post?.summary ?? ""} className="inp" placeholder="One line. Shown on the News page and in the email." /></div>
          <div><label className="lbl" htmlFor="body">Full text</label><textarea id="body" name="body" defaultValue={post?.body} className="inp !min-h-[300px]" placeholder="Write the full notice. Leave a blank line between paragraphs." /></div>
        </div>
        <div className="space-y-4">
          <div className="card p-5">
            <p className="lbl">Cover photo</p>
            <PhotoPick name="cover" current={post?.cover_url ?? null} label={post?.cover_url ? "Change photo" : "Add a photo"} aspect="aspect-[16/10]" />
            {post?.cover_url && <label className="mt-3 flex items-center gap-2 text-sm text-slate"><input type="checkbox" name="remove_cover" className="size-4 accent-brand" />Remove the photo</label>}
          </div>
          <div className="card space-y-4 p-5">
            <label className="flex items-center justify-between gap-3"><span><span className="block text-sm font-semibold">Show on the website</span><span className="text-xs text-slate">Off keeps it as a draft.</span></span><Toggle name="published" on={post?.published ?? true} /></label>
            <div><label className="lbl" htmlFor="publish_at">Goes live</label><input id="publish_at" name="publish_at" type="datetime-local" defaultValue={post ? local(post.publish_at) : ""} className="inp" /><p className="mt-1 text-xs text-slate">Leave empty to go live now. Lagos time.</p></div>
            <div><label className="lbl" htmlFor="display_days">Keep it up for</label>
              <select id="display_days" name="display_days" defaultValue={DURATIONS.some(([v]) => v === days) ? days : "0"} className="inp">{DURATIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <label className="flex items-center justify-between gap-3"><span><span className="block text-sm font-semibold">Pin to the top</span><span className="text-xs text-slate">For important notices.</span></span><Toggle name="pinned" on={post?.pinned ?? false} /></label>
            <label className="flex items-center justify-between gap-3 rounded-xl bg-[#f6f9fb] p-3"><span><span className="block text-sm font-semibold">Email subscribers</span><span className="text-xs text-slate">{post?.notified_at ? `Sent ${fmtDate(post.notified_at, true)}. It won't send twice.` : `Sends to ${fmtNum(subscribers)} people when it goes live.`}</span></span><Toggle name="notify" on={post?.notify_subscribers ?? false} /></label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2"><Submit>{post ? "Save changes" : "Publish"}</Submit></div>
        </div>
      </ActionForm>
      {post && <form action={deleteNews} className="mt-4 xl:ml-auto xl:w-[360px]"><input type="hidden" name="id" value={post.id} /><Confirm message="Delete this post for good?" className="abtn abtn-danger"><Icon name="trash" className="size-[18px]" />Delete post</Confirm></form>}
    </>
  );
}
