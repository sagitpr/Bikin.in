"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

interface SmoothRevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export function SmoothReveal({
  children,
  delay = 0,
  y = 18,
  className,
}: SmoothRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.45,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
