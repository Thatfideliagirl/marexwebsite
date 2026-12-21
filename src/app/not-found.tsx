import Link from "@/components/Link";
import { Contours } from "@/components/Contours";

export default function NotFound() {
  return (
    <section className="relative isolate grid min-h-[100svh] place-items-center overflow-hidden bg-navy-950 px-6 text-center text-white">
      <Contours className="drift absolute inset-0 -z-10 h-full w-full text-teal-400/15" />
      <div>
        <h1 className="display text-[clamp(3rem,10vw,8rem)]">Off the chart</h1>
        <p className="mx-auto mt-6 max-w-sm text-fog">This page isn&apos;t on our route. It may have moved, or the link has a typo.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-gold">Back to the homepage</Link>
          <Link href="/contact" className="btn btn-ghost">Contact us</Link>
        </div>
      </div>
    </section>
  );
}
