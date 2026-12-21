import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { SimpleForm } from "@/components/SimpleForm";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Hail Us" };

export default function Contact() {
  return (
    <>
      <PageHero eyebrow="Hail Us · Contact" title="Open channel" intro="General questions, partnerships or press. For pricing, the quote form is faster." />
      <section className="bg-paper py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1400px] gap-16 px-6 lg:grid-cols-[0.7fr_1.3fr] lg:px-10">
          <div className="space-y-10">
            <div><p className="label text-ink/45">Base</p><p className="mt-3 leading-relaxed">{site.address}</p><p className="label mt-3 text-ink/40">{site.coords.lat} · {site.coords.lon}</p></div>
            {site.phone && <div><p className="label text-ink/45">Phone</p><p className="mt-3">{site.phone}</p></div>}
            {site.email && <div><p className="label text-ink/45">Email</p><p className="mt-3">{site.email}</p></div>}
          </div>
          <div className="rounded-[4px] bg-white p-6 sm:p-10"><SimpleForm kind="contact" /></div>
        </div>
      </section>
    </>
  );
}
