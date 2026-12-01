"use client";

import { motion } from "motion/react";

const EASE_LUXURY = [0.65, 0.01, 0.05, 0.99] as const;

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE_LUXURY }}
    >
      {children}
    </motion.div>
  );
}
