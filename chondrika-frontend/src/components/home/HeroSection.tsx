"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Sparkles } from "lucide-react";
import { WHATSAPP_Link } from "@/constants/links";
import { WhatsappIcon } from "@/assets/icons";
import { EASING_BEZIER, staggerContainer, staggerItem } from "@/components/motion/variants";

const comboItems = [
  { icon: "💎", label: "শাড়ি" },
  { icon: "🪡", label: "ব্লাউজ পিস" },
  { icon: "⭕", label: "চুড়ি" },
  { icon: "🌸", label: "বিন্দি" },
  { icon: "🌿", label: "মেহেদি" },
  { icon: "🚚", label: "সারাদেশে ডেলিভারি" },
];

export default function HeroSection() {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Moves the background up as the user scrolls down
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "-20%"]);

  const whatsappUrl = `${WHATSAPP_Link}?text=${encodeURIComponent(
    "হ্যালো! আমি চন্দ্রিকা শাড়ির কম্বো কালেকশন সম্পর্কে জানতে চাই।"
  )}`;

  return (
    <div ref={containerRef} className="relative overflow-hidden">
      {/* Expanded background container to avoid clipping */}
      <motion.div
        style={{ y: bgY }}
        className="absolute -top-10 -bottom-10 inset-x-0 h-[120%] bg-[url('/hero-background.webp')] bg-cover bg-center bg-no-repeat pointer-events-none will-change-transform"
        aria-hidden="true"
      />

      {/* Royal Overlay */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#2A0D5C]/90 via-[#22094c]/85 to-[#15042e]/92 pointer-events-none"
        aria-hidden="true"
      />

      {/* Main Hero Content */}
      <section className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28 flex flex-col items-center justify-center text-center">
        {/* Eyebrow Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASING_BEZIER }}
          className="inline-flex items-center gap-2 rounded-full border border-secondary/35 bg-secondary/10 px-3.5 py-1 text-[11px] sm:text-xs font-medium text-secondary backdrop-blur-md mb-4 sm:mb-6"
        >
          <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-secondary" />
          <span className="tracking-widest uppercase">
            এক্সক্লুসিভ কালেকশন
          </span>
        </motion.div>

        {/* Hero Title */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: EASING_BEZIER }}
          className="font-sans text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.2] sm:leading-[1.18] max-w-3xl mb-4 sm:mb-5"
        >
          প্রতিটি রঙে{" "}
          <span className="text-secondary font-serif font-normal italic">
            তোমার গল্প
          </span>
        </motion.h1>

        {/* Hero Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: EASING_BEZIER }}
          className="font-sans text-xs sm:text-base text-white/75 max-w-lg sm:max-w-xl mx-auto leading-relaxed mb-7 sm:mb-9 font-light"
        >
          ঐতিহ্যের আভিজাত্য আর আধুনিক রুচির অনন্য শাড়ি কম্বো — প্রিমিয়াম কাতান ও হাফ সিল্ক শাড়ির সাথে ম্যাচিং ব্লাউজ পিস, চুড়ি, বিন্দি ও মেহেদি।
        </motion.p>

        {/* CTA Buttons with touch feedback */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: EASING_BEZIER }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto mb-10 sm:mb-12"
        >
          <motion.div
            whileTap={{ scale: 0.97 }}
            className="w-full sm:w-auto"
          >
            <Link
              href="/products"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-6 py-3 sm:px-7 sm:py-3.5 font-sans text-xs sm:text-sm font-semibold text-primary transition-all duration-200 hover:bg-secondary/90 hover:shadow-lg hover:shadow-secondary/20 cursor-pointer"
            >
              <span>সকল কম্বো কালেকশন</span>
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>
          </motion.div>

          <motion.div
            whileTap={{ scale: 0.97 }}
            className="w-full sm:w-auto"
          >
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 sm:px-7 sm:py-3.5 font-sans text-xs sm:text-sm font-medium text-white/90 backdrop-blur-md transition-colors hover:bg-white/10 cursor-pointer"
            >
              <WhatsappIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#25D366]" />
              <span>হোয়াটসঅ্যাপে অর্ডার</span>
            </a>
          </motion.div>
        </motion.div>

        {/* Combo Items Pills (Staggered Reveal) */}
        <motion.div
          variants={staggerContainer(0.06, 0.4)}
          initial="hidden"
          animate="visible"
          className="w-full max-w-2xl border-t border-white/10 pt-6"
        >
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-[11px] sm:text-xs text-white/70">
            {comboItems.map((item, idx) => (
              <motion.div
                key={idx}
                variants={staggerItem}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-2.5 py-1 backdrop-blur-xs"
              >
                <span className="text-xs" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="font-sans">{item.label}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>
    </div>
  );
}