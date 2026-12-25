import Image from "next/image";
import Link from "@/components/Link";
import { Contours } from "./Contours";

type Crumb = { href?: string; label: string };

// Inner-page header. With a photo it is a full-bleed image that slowly settles in, the words
// rising over a dark gradient; without one it is the navy chart-contour field.
export function PageHero({ title, intro, kicker, img, pos = "center", crumbs, children, short }: {
  title: string; intro?: string; kicker?: string; img?: string; pos?: string; crumbs?: Crumb[]; children?: React.ReactNode; short?: boolean;
}) {
  const trail = crumbs ?? [{ label: title }];
  return (
    <section className={`page-hero on-dark relative isolate flex overflow-hidden bg-navy-950 text-white ${img ? "min-h-[min(78svh,760px)] items-end" : short ? "items-end pt-32 lg:pt-40" : "min-h-[52svh] items-end"}`}>
      {img ? (
        <>
          <Image src={img} alt="" fill priority sizes="100vw" className="hero-settle -z-20 object-cover" style={{ objectPosition: pos }} />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(4,16,30,.94)_0%,rgba(4,16,30,.62)_42%,rgba(4,16,30,.22)_72%,rgba(4,16,30,.55)_100%)]" />
        </>
      ) : <Contours className="drift absolute inset-0 -z-10 h-full w-full text-teal-400/[0.14]" />}
      <div className="hero-rise mx-auto w-full max-w-[1400px] px-5 pb-14 pt-32 lg:px-10 lg:pb-20">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-white/65">
          <Link href="/" className="hover:text-white">Home</Link>
          {trail.map((c) => (
            <span key={c.label} className="flex items-center gap-2"><span aria-hidden>/</span>{c.href ? <Link href={c.href} className="hover:text-white">{c.label}</Link> : <span className="text-white/90">{c.label}</span>}</span>
          ))}
        </nav>
        {kicker && <p className="kicker">{kicker}</p>}
        <h1 className="display mt-4 max-w-4xl text-[clamp(2.5rem,6.2vw,5.4rem)]">{title}</h1>
        {intro && <p className="mt-6 max-w-2xl text-lg text-white/80 sm:text-xl">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
