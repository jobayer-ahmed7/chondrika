import { Variants } from "motion/react";

/**
 * Standard easing curves for smooth, elegant Bengali royal brand experience.
 */
export const EASING_BEZIER = [0.22, 1, 0.36, 1] as const;

/**
 * Fade in with subtle upward translation (ideal for text, cards, containers).
 * Reduced distance (16px - 20px) optimized for mobile viewport smoothness.
 */
export const fadeInUp: Variants = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: EASING_BEZIER,
    },
  },
};

/**
 * Fade in with subtle downward translation.
 */
export const fadeInDown: Variants = {
  hidden: {
    opacity: 0,
    y: -14,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: EASING_BEZIER,
    },
  },
};

/**
 * Scale in gently with fade (ideal for badges, icons, guarantee pills).
 */
export const fadeInScale: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.94,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: EASING_BEZIER,
    },
  },
};

/**
 * Parent container variant that staggers children reveals.
 */
export const staggerContainer = (
  staggerTime = 0.08,
  delayChildren = 0.04
): Variants => ({
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: staggerTime,
      delayChildren: delayChildren,
    },
  },
});

/**
 * Child item variant for staggered containers.
 */
export const staggerItem: Variants = {
  hidden: {
    opacity: 0,
    y: 16,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: EASING_BEZIER,
    },
  },
};

/**
 * Touch / Click micro-interaction for buttons and cards.
 */
export const tapAnimation = {
  whileTap: { scale: 0.97 },
  whileHover: { scale: 1.01 },
  transition: { duration: 0.15, ease: "easeOut" },
};
