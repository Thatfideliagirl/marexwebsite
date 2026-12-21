import { Contours } from "./Contours";

export function PageHero({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-950 pb-16 pt-40 text-white lg:pb-24 lg:pt-48">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(90%_80%_at_80%_20%,#14355f_0%,#0a1a2f_45%,#060f1c_100%)]" />
      <Contours className="drift absolute inset-0 -z-10 h-full w-full text-teal-400/[0.14]" />
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <p className="label text-teal-400">{eyebrow}</p>
        <h1 className="display mt-5 max-w-[14ch] text-[clamp(2.8rem,8vw,7.2rem)]">{title}</h1>
        {intro && <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/70">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
