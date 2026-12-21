"use client";
import Image from "next/image";
import Link from "@/components/Link";
import { motion } from "framer-motion";
import { Ocean } from "./Ocean";
import { Vessel } from "./Vessel";
import lockup from "../../public/brand/marex-logo-light.png";

const ease = [0.2, 0.7, 0.2, 1] as const;
const up = (d: number) => ({ initial: { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay: d, ease } });

export function Hero() {
  return (
    <section className="relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-navy-950 text-white">
      <Ocean className="absolute inset-0 -z-10 h-full w-full" />
      {/* a vessel crossing the horizon */}
      <div className="pointer-events-none absolute inset-x-0 top-[34%] -z-10 -translate-y-[86%]">
        <div className="sail w-[clamp(90px,12vw,190px)]">
          <div className="bob"><Vessel kind="osv" lights className="ship-lights w-full text-[#030a14] [--win:#e0b85c33]" /></div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[62%] bg-[linear-gradient(to_top,rgba(4,12,24,.82),rgba(4,12,24,.35)_60%,transparent)]" />

      <div className="mx-auto flex h-full max-w-[1400px] flex-col justify-end px-5 pb-28 sm:pb-20 lg:px-10 lg:pb-24">
        <motion.div {...up(0.15)}>
          <Image src={lockup} alt="MAREX, Marine Experts Shipping Company Ltd" priority className="h-auto w-[min(440px,78vw)]" sizes="440px" />
        </motion.div>
        <motion.h1 {...up(0.35)} className="display mt-8 max-w-4xl text-[clamp(2.1rem,5.2vw,4.6rem)]">
          Shipping agency, crew and marine logistics in Port Harcourt
        </motion.h1>
        <motion.p {...up(0.5)} className="mt-5 max-w-2xl text-lg text-white/85 sm:text-xl">
          We clear your vessel, supply certified seafarers and move your supplies and cargo, from Onne to offshore.
        </motion.p>
        <motion.div {...up(0.65)} className="mt-9 flex flex-wrap gap-3">
          <Link href="/quote" className="btn btn-gold">Request a quote</Link>
          <Link href="#services" className="btn btn-ghost">Our services</Link>
        </motion.div>
      </div>
      <motion.a href="#services" aria-label="Scroll to services" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}
        className="absolute bottom-6 right-6 hidden h-12 w-7 justify-center rounded-full border border-white/40 pt-2 lg:flex">
        <span className="h-2 w-1 animate-bounce rounded-full bg-white" />
      </motion.a>
    </section>
  );
}
