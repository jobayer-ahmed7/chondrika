"use client";

import { motion } from "motion/react";
import Link from "next/link";

import { Sparkles, MessageCircle, ArrowDown, Gift } from "lucide-react";

import Reveal from "@/components/motion/Reveal";

export default function CouponBanner() {
  const scrollToContact = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const element = document.getElementById("contact");
    if (element) {
      e.preventDefault();
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="bg-background py-8 sm:py-12 border-b border-border/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary via-[#361375] to-primary p-6 sm:p-8 md:p-10 text-primary-foreground shadow-xl border border-secondary/30">
            {/* Background Decorative Ambient Glows */}
            <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-secondary/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-secondary/15 blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
              {/* Left Content Area */}
              <div className="flex-1 text-center lg:text-left space-y-3 sm:space-y-4 max-w-2xl">
                {/* Eyebrow badge */}
                <div className="inline-flex items-center gap-2 rounded-full border border-secondary/40 bg-secondary/15 px-3.5 py-1 text-xs font-semibold text-secondary">
                  <Sparkles className="h-3.5 w-3.5 text-secondary animate-pulse" />
                  <span className="tracking-wider uppercase">স্পেশাল ডিসকাউন্ট কুপন</span>
                </div>

                {/* Main Headline */}
                <h2 className="font-sans text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight">
                  মেসেজ দিলেই পাচ্ছেন{" "}
                  <span className="text-secondary underline decoration-secondary/40 underline-offset-4">
                    অতিরিক্ত ৳২০০ পর্যন্ত
                  </span>{" "}
                  ডিসকাউন্ট কুপন!
                </h2>

                {/* Subtitle mentioning WhatsApp, Messenger, and Instagram DM */}
                <p className="font-sans text-xs sm:text-sm text-primary-foreground/85 leading-relaxed">
                  আমাদের হোয়াটসঅ্যাপ, ফেসবুক মেসেঞ্জার বা ইনস্টাগ্রাম DM-এ মেসেজ দিয়ে সহজেই সংগ্রহ করুন আপনার স্পেশাল সিক্রেট কুপন কোড এবং শাড়ির কম্বো অর্ডারে ইনস্ট্যান্ট ছাড় উপভোগ করুন।
                </p>

                {/* CTA Action */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                  <Link
                    href="/#contact"
                    onClick={scrollToContact}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-secondary hover:bg-secondary/90 text-primary font-sans text-xs sm:text-sm font-bold py-3.5 px-6 shadow-lg transition-all duration-300 hover:scale-103 active:scale-97 cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>কুপন পেতে মেসেজ দিন</span>
                    <ArrowDown className="h-4 w-4" />
                  </Link>

                  <span className="text-[11px] text-primary-foreground/60 hidden sm:inline-block">
                    *যেকোনো শাড়ি কম্বো অর্ডারে প্রযোজ্য
                  </span>
                </div>
              </div>

              {/* Right Side: Visual Interactive Voucher Ticket */}
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
                className="w-full sm:w-auto shrink-0 max-w-sm"
              >
                <Link
                  href="/#contact"
                  onClick={scrollToContact}
                  className="group relative block rounded-2xl border-2 border-dashed border-secondary/60 bg-black/25 p-5 sm:p-6 backdrop-blur-md transition-all duration-300 hover:border-secondary hover:bg-black/35 cursor-pointer shadow-lg"
                >
                  {/* Voucher Header */}
                  <div className="flex items-center justify-between gap-3 border-b border-secondary/30 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary/20 text-secondary">
                        <Gift className="h-4 w-4" />
                      </div>
                      <span className="font-serif text-sm font-bold text-secondary">
                        চন্দ্রিকা গিফট ভাউচার
                      </span>
                    </div>

                    <span className="rounded-full bg-secondary/20 px-2.5 py-0.5 text-[10px] font-semibold text-secondary">
                      সীমিত অফার
                    </span>
                  </div>

                  {/* Voucher Amount */}
                  <div className="text-center py-2">
                    <div className="flex items-center justify-center gap-1.5 text-secondary">
                      <span className="font-sans text-3xl sm:text-4xl font-extrabold tracking-tight">
                        ৳২০০ 
                      </span>
                    </div>
                    <span className="font-sans text-xs font-semibold text-white/90 block mt-1">
                      পর্যন্ত ছাড় 
                    </span>
                  </div>

                  {/* Secret Coupon Placeholder Box */}
                  <div className="mt-4 rounded-xl border border-secondary/40 bg-secondary/10 p-3 text-center transition-colors group-hover:bg-secondary/20">
              
                    <span className="text-[10px] text-primary-foreground/75 block ">
                      কোড পাওয়ার জন্য মেসেজ করুন 👉
                    </span>
                  </div>
                </Link>
              </motion.div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
