import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Newsletter } from "@/components/Newsletter";

export const metadata: Metadata = { title: "Dispatches" };

export default function News() {
  return (
    <>
      <PageHero eyebrow="Dispatches · News" title="From the desk" intro="Company news, port notices and announcements." />
      <section className="bg-white py-24 lg:py-32">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="grid place-items-center rounded-[4px] border border-dashed border-ink/20 px-6 py-24 text-center">
            <p className="label text-ink/40">No dispatches yet</p>
            <p className="display-soft mt-4 max-w-md text-2xl">The first notice goes out soon. Get it by email.</p>
            <div className="mt-8 w-full max-w-md"><Newsletter /></div>
          </div>
        </div>
      </section>
    </>
  );
}
