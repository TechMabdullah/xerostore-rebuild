"use client";

import { motion, useReducedMotion } from "framer-motion";
import { REVEAL_EASE } from "@/lib/motion-tokens";
import { cn } from "@/lib/utils";

interface TextRevealProps {
  lines: string[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  immediate?: boolean;
}

export function TextReveal({
  lines,
  className,
  lineClassName,
  delay = 0,
  immediate = false,
}: TextRevealProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div className={cn("space-y-1", className)}>
      {lines.map((line, index) => (
        <div key={`${line}-${index}`} className="overflow-hidden">
          <motion.span
            className={cn("block will-change-transform", lineClassName)}
            initial={
              prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: "105%" }
            }
            animate={
              immediate ? { opacity: 1, y: 0 } : undefined
            }
            whileInView={
              immediate ? undefined : { opacity: 1, y: 0 }
            }
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              duration: 0.72,
              ease: REVEAL_EASE,
              delay: delay + index * 0.08,
            }}
          >
            {line}
          </motion.span>
        </div>
      ))}
    </div>
  );
}
