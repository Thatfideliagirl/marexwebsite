import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Newsletter } from "@/components/Newsletter";

export const metadata: Metadata = { title: "Dispatches", description: "MAREX company news and port notices." };

export default function News() {
  return (
    <>
      <PageHero title="News &amp; notices" intro="Company news, port notices and announcements." />
      <section className="bg-paper py-24 lg:py-32">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <h2 className="display-soft text-3xl">No dispatches yet.</h2>
          <p className="mt-4 text-slate">The first notice goes out soon. Leave your email and it comes to you.</p>
          <div className="mx-auto mt-8 max-w-md text-left"><Newsletter /></div>
        </div>
      </section>
    </>
  );
}
