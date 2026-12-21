import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { SimpleForm } from "@/components/SimpleForm";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Hail Us", description: "Contact MAREX in Port Harcourt." };

export default function Contact() {
  return (
    <>
      <PageHero title="Hail us" intro="General questions, partnerships or press. For prices, the quote form is quicker." />
      <section className="bg-mist py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1400px] gap-16 px-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:px-10">
          <dl className="space-y-8">
            <div><dt className="font-semibold">Office</dt><dd className="mt-2 text-slate">{site.address}</dd><dd className="data mt-2 text-slate">{site.coords.lat} {site.coords.lon}</dd></div>
            {site.phone && <div><dt className="font-semibold">Phone</dt><dd className="mt-2"><a href={site.phoneHref} className="underline-offset-4 hover:underline">{site.phone}</a></dd></div>}
            {site.whatsapp && <div><dt className="font-semibold">WhatsApp</dt><dd className="mt-2"><a href={site.whatsapp} target="_blank" rel="noopener" className="underline-offset-4 hover:underline">Message us on WhatsApp</a></dd></div>}
            {site.email && <div><dt className="font-semibold">Email</dt><dd className="mt-2 break-all"><a href={`mailto:${site.email}`} className="underline-offset-4 hover:underline">{site.email}</a></dd></div>}
            {site.instagram && <div><dt className="font-semibold">Instagram</dt><dd className="mt-2"><a href={site.instagram} target="_blank" rel="noopener" className="underline-offset-4 hover:underline">@marexshipping</a></dd></div>}
          </dl>
          <div className="rounded-lg bg-paper p-6 sm:p-10"><SimpleForm kind="contact" /></div>
        </div>
      </section>
    </>
  );
}
