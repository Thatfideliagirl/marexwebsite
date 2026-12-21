"use client";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

// Tide reveal: the block rises a little while a wipe uncovers it from the bottom, once.
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className}
      initial={{ opacity: 0, y: 32, clipPath: "inset(18% 0 0 0 round 24px)" }}
      whileInView={{ opacity: 1, y: 0, clipPath: "inset(0% 0 0 0 round 24px)" }}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={{ duration: 0.9, delay, ease: [0.2, 0.7, 0.2, 1] }}>
      {children}
    </motion.div>
  );
}
