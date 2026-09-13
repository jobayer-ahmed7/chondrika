"use client";

import { motion, HTMLMotionProps } from "motion/react";
import { ReactNode } from "react";
import { staggerContainer, staggerItem } from "./variants";

interface StaggerContainerProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  staggerTime?: number;
  delayChildren?: number;
  className?: string;
  once?: boolean;
}

export function StaggerContainer({
  children,
  staggerTime = 0.08,
  delayChildren = 0.05,
  className = "",
  once = true,
  ...props
}: StaggerContainerProps) {
  return (
    <motion.div
      variants={staggerContainer(staggerTime, delayChildren)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, margin: "-30px" }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  className?: string;
}

export function StaggerItem({
  children,
  className = "",
  ...props
}: StaggerItemProps) {
  return (
    <motion.div variants={staggerItem} className={className} {...props}>
      {children}
    </motion.div>
  );
}
