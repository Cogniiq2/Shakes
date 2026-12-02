"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import type React from "react";
import { useRef } from "react";

/** Leichter Parallax (max. ~4 %) für große Bildflächen */
export function Parallax({ children, className, range = 40 }: { children: React.ReactNode; className?: string; range?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-range / 2, range / 2]);
  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="h-full w-full">
        {children}
      </motion.div>
    </div>
  );
}
