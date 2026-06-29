"use client";
import { motion } from "motion/react";
import Link from "next/link";
import Image from "next/image";

interface BrandLogoProps {
  /** Size of the logo image in pixels. Defaults to 40. */
  size?: number;
  /** Tailwind text size class for the wordmark. Defaults to "text-2xl". */
  textClassName?: string;
  /** Extra classes for the wrapping Link. */
  className?: string;
}

const AnimatedBrandLogo = ({
  size = 40,
  textClassName = "text-xl",
  className = "",
}: BrandLogoProps) => {
  return (
    <Link href="/" className={`flex items-center w-28 ${className}`}>
      <div className="relative z-10" style={{ width: size, height: size }}>
        <Image
          src="/logo.png"
          alt="Chondrika Logo"
          width={size}
          height={size}
          className="rounded-full"
        />
      </div>

      <motion.span
        initial={{ opacity: 0, x: -size * 0.6, marginLeft: -size * 0.6 }}
        animate={{ opacity: 1, x: 0, marginLeft: 8 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`relative z-0 font-sans ${textClassName} font-semibold tracking-wider text-secondary`}
      >
        চন্দ্রিকা
      </motion.span>
    </Link>
  );
};

export default AnimatedBrandLogo;
