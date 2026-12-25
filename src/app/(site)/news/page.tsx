import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/PageHero";
import { Newsletter } from "@/components/Newsletter";
import { Reveal } from "@/components/Reveal";
import { getPublicNews } from "@/lib/content";

export const metadata: Metadata = { title: "News & notices", description: "MAREX company news and port notices from Port Harcourt." };
const date = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });

export default async function News() {
  const posts = await getPublicNews();
  return (
    <>
      <PageHero title="News & notices" kicker="Updates" short crumbs={[{ label: "News" }]} intro="Company news, port notices and announcements." />
      <section className="bg-paper py-20 lg:py-28">
        <div className="mx-auto max-w-[1100px] px-5 lg:px-10">
          {posts.length ? (
            <div className="space-y-8">
              {posts.map((p) => (
                <Reveal key={p.id}>
                  <article id={`n-${p.id}`} className="grid scroll-mt-28 overflow-hidden rounded-3xl bg-mist ring-1 ring-ink/8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                    {p.cover_url && <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[300px]"><Image src={p.cover_url} alt="" fill sizes="(min-width:768px) 45vw, 100vw" className="object-cover" /></div>}
                    <div className={`p-7 sm:p-10 ${p.cover_url ? "" : "md:col-span-2"}`}>
                      <p className="kicker">{p.pinned ? "Notice" : "News"} · {date(p.publish_at)}</p>
                      <h2 className="display mt-4 text-[clamp(1.6rem,3vw,2.3rem)]">{p.title}</h2>
                      {p.summary && <p className="mt-3 text-lg text-slate">{p.summary}</p>}
                      {p.body && (
                        <details className="group mt-5">
                          <summary className="inline-flex cursor-pointer list-none items-center gap-2 font-semibold text-teal-700 [&::-webkit-details-marker]:hidden">
                            <span className="group-open:hidden">Read more</span><span className="hidden group-open:inline">Show less</span><span aria-hidden className="transition group-open:rotate-180">↓</span>
                          </summary>
                          <div className="mt-4 space-y-4 text-[1.02rem] leading-relaxed">{p.body.split(/\n\s*\n/).map((para, i) => <p key={i} className="whitespace-pre-line">{para}</p>)}</div>
                        </details>
                      )}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="display-soft text-3xl">No notices right now.</h2>
              <p className="mt-4 text-slate">Leave your email and the next one comes straight to you.</p>
            </div>
          )}
          <div className="mx-auto mt-16 max-w-md"><p className="mb-3 text-center font-semibold">Get notices by email</p><Newsletter /></div>
        </div>
      </section>
    </>
  );
}
