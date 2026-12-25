"use client";
import { useEffect, useState } from "react";
import Link from "@/components/Link";
import type { PublicNews } from "@/lib/content";

const SHOW_FOR = 15000; // ms on screen; the gold line counts it down, and hovering pauses it.

// A small notice card for the latest pinned (or brand-new) news post. It slides in a few seconds
// after the page opens, once per post per visitor, and never on the admin or the News page itself.
export function NewsPop({ post }: { post: Pick<PublicNews, "id" | "title" | "summary" | "cover_url" | "pinned" | "publish_at"> | null }) {
  const [on, setOn] = useState(false);
  const [paused, setPaused] = useState(false);
  const key = post ? `marex-news-${post.id}` : "";
  useEffect(() => {
    if (!post || location.pathname.startsWith("/news") || localStorage.getItem(key)) return;
    if (!post.pinned && Date.now() - +new Date(post.publish_at) > 14 * 86400000) return;
    const t = setTimeout(() => setOn(true), 3500);
    return () => clearTimeout(t);
  }, [post, key]);
  if (!post) return null;
  const close = () => { setOn(false); localStorage.setItem(key, "1"); };
  return (
    <aside aria-live="polite" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      className={`news-pop fixed bottom-24 left-4 right-4 z-40 mx-auto max-w-[380px] overflow-hidden rounded-2xl bg-navy-950 text-white shadow-[0_24px_60px_-20px_rgba(0,0,0,.6)] ring-1 ring-white/10 sm:bottom-6 sm:right-auto ${on ? "is-on" : ""}`}>
      <div className="flex gap-4 p-4 pr-11">
        {post.cover_url && <img src={post.cover_url} alt="" className="size-16 shrink-0 rounded-xl object-cover" />}
        <div className="min-w-0">
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-gold-400">{post.pinned ? "Notice" : "New"}</p>
          <p className="mt-1 font-display font-semibold leading-snug">{post.title}</p>
          {post.summary && <p className="mt-1 line-clamp-2 text-sm text-white/70">{post.summary}</p>}
          <Link href={`/news#n-${post.id}`} onClick={close} className="mt-2 inline-block text-sm font-semibold text-gold-400 underline-offset-4 hover:underline">Read more</Link>
        </div>
      </div>
      <button onClick={close} aria-label="Close notice" className="absolute right-2 top-2 grid size-9 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white">✕</button>
      {on && <span className="news-pop-line" style={{ animationDuration: `${SHOW_FOR}ms`, animationPlayState: paused ? "paused" : "running" }} onAnimationEnd={close} />}
    </aside>
  );
}
