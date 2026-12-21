import Link from "@/components/Link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { lines } from "@/config/site";
import { PageHero } from "@/components/PageHero";

export function generateStaticParams() { return lines.map((l) => ({ slug: l.slug })); }
export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params; const l = lines.find((x) => x.slug === slug); return { title: l?.title ?? "Services", description: l?.line };
}

export default async function Line({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const i = lines.findIndex((x) => x.slug === slug); if (i < 0) notFound();
  const l = lines[i], nxt = lines[(i + 1) % lines.length];
  return (
    <>
      <PageHero title={l.title} intro={`${l.kicker}. ${l.line}`}>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href={`/quote?service=${l.slug}`} className="btn btn-gold">Get a {l.title.toLowerCase()} quote</Link>
          {l.slug === "manning" && <Link href="/careers" className="btn btn-ghost">Apply as a seafarer</Link>}
        </div>
      </PageHero>
      <section className="bg-paper py-24 lg:py-32">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-6 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)] lg:px-10">
          <h2 className="display text-[clamp(1.8rem,3vw,2.6rem)]">What&apos;s covered</h2>
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {l.items.map((it) => (
              <li key={it} className="display-soft py-4 text-xl">{it}</li>
            ))}
          </ul>
        </div>
      </section>
      <Link href={`/services/${nxt.slug}`} className="group block bg-mist">
        <div className="mx-auto flex max-w-[1400px] items-end justify-between gap-6 px-6 py-20 lg:px-10">
          <div><p className="text-slate">Next service</p><p className="display mt-3 text-[clamp(2.4rem,6vw,5.4rem)] transition-colors group-hover:text-navy-700">{nxt.title}</p></div>
          <span aria-hidden className="display text-5xl transition-transform duration-300 group-hover:translate-x-3">→</span>
        </div>
      </Link>
    </>
  );
}
