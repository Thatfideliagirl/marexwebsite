import { Contours } from "./Contours";

export function PageHero({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-950 pb-16 pt-36 text-white lg:pb-24 lg:pt-44">
      <Contours className="drift absolute inset-0 -z-10 h-full w-full text-teal-400/[0.14]" />
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <h1 className="display max-w-[14ch] text-[clamp(2.6rem,7.6vw,6.8rem)]">{title}</h1>
        {intro && <p className="mt-8 max-w-xl text-lg text-fog">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
