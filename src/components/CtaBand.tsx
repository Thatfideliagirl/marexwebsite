import Link from "@/components/Link";

// Closing band used across inner pages: the same night-or-day port picture as the homepage.
export function CtaBand({ whatsapp, title = "Have a vessel coming into Port Harcourt?", text = "Tell us the vessel, the port and the date. We reply with a plan and a written quote." }: { whatsapp?: string | null; title?: string; text?: string }) {
  return (
    <section className="cta on-dark relative isolate overflow-hidden py-28 text-white lg:py-36">
      <div aria-hidden className="cta-bg absolute inset-0 -z-10 bg-cover bg-center" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(4,16,30,.92),rgba(4,16,30,.62)_50%,rgba(4,16,30,.92))]" />
      <div className="mx-auto max-w-[1400px] px-5 text-center lg:px-10">
        <p className="kicker justify-center">One desk</p>
        <h2 className="display mx-auto mt-5 max-w-4xl text-[clamp(2.1rem,5vw,4.4rem)]">{title}</h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-white/75">{text}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/quote" className="btn btn-gold">Request a quote</Link>
          {whatsapp && <a href={whatsapp} target="_blank" rel="noopener" className="btn btn-ghost">Chat on WhatsApp</a>}
        </div>
      </div>
    </section>
  );
}
