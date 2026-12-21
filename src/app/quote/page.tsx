import { Suspense } from "react";
import type { Metadata } from "next";
import { QuoteForm } from "@/components/QuoteForm";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Request a Quote" };

export default function Quote() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[0.8fr_1.2fr]">
      <aside className="relative bg-navy-950 px-6 pb-12 pt-32 text-white lg:sticky lg:top-0 lg:h-screen lg:px-10 lg:pt-40">
        <h1 className="display text-[clamp(2.6rem,5.4vw,5rem)]">Tell us<br />what you<br />need.</h1>
        <p className="mt-6 max-w-xs text-fog">Four short steps. We only ask what the service needs.</p>
        <p className="data absolute bottom-10 hidden text-fog lg:block">{site.coords.lat} {site.coords.lon}</p>
      </aside>
      <section className="bg-mist px-6 py-14 lg:px-16 lg:pt-40">
        <div className="max-w-2xl"><Suspense><QuoteForm /></Suspense></div>
      </section>
    </div>
  );
}
