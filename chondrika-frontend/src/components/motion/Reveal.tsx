"use client";

import { motion, HTMLMotionProps } from "motion/react";
import { ReactNode } from "react";
import { EASING_BEZIER } from "./variants";

interface RevealProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  direction?: "up" | "down" | "left" | "right" | "none";
  delay?: number;
  duration?: number;
  distance?: number;
  className?: string;
  once?: boolean;
}

export default function Reveal({
  children,
  direction = "up",
  delay = 0,
  duration = 0.5,
  distance = 18,
  className = "",
  once = true,
  ...props
}: RevealProps) {
  const getInitialPosition = () => {
    switch (direction) {
      case "up":
        return { y: distance, x: 0 };
      case "down":
        return { y: -distance, x: 0 };
      case "left":
        return { x: distance, y: 0 };
      case "right":
        return { x: -distance, y: 0 };
      case "none":
      default:
        return { x: 0, y: 0 };
    }
  };

  const initialOffset = getInitialPosition();

  return (
    <motion.div
      initial={{ opacity: 0, ...initialOffset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, margin: "-30px" }}
      transition={{
        duration,
        delay,
        ease: EASING_BEZIER,
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}
