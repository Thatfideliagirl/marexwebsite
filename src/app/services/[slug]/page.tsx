import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { lines } from "@/config/site";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";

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
      <PageHero eyebrow={`${l.n} · ${l.kicker}`} title={l.title} intro={l.line}>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href={`/quote?service=${l.slug}`} className="label rounded-full bg-gold-400 px-7 py-4 font-medium text-navy-950 transition hover:bg-white">Quote this</Link>
          {l.slug === "manning" && <Link href="/careers" className="label rounded-full border border-white/30 px-7 py-4 transition hover:bg-white/10">I&apos;m a seafarer →</Link>}
        </div>
      </PageHero>
      <section className="bg-white py-24 lg:py-32">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <p className="label text-teal-500">Full scope</p>
          <ol className="mt-10 grid border-t border-ink/10 sm:grid-cols-2 lg:grid-cols-3">
            {l.items.map((it, k) => (
              <Reveal key={it} delay={(k % 3) * 0.05}>
                <li className="group flex h-full items-baseline gap-5 border-b border-ink/10 py-7 pr-6">
                  <span className="label text-gold-500">{String(k + 1).padStart(2, "0")}</span>
                  <span className="display-soft text-xl transition-transform duration-500 group-hover:translate-x-2">{it}</span>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
      <Link href={`/services/${nxt.slug}`} className="group block bg-paper">
        <div className="mx-auto flex max-w-[1400px] items-end justify-between gap-6 px-6 py-20 lg:px-10">
          <div><p className="label text-ink/45">Next port · {nxt.n}</p><p className="display mt-4 text-[clamp(2.4rem,6vw,5.4rem)] transition-colors group-hover:text-navy-700">{nxt.title}</p></div>
          <span className="display text-5xl transition-transform duration-500 group-hover:translate-x-3">→</span>
        </div>
      </Link>
    </>
  );
}
