"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  Globe,
  MessageCircle,
  ShoppingBag,
  MapPin,
  Truck,
  Sparkles,
  Send,
  Camera,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { WHATSAPP_Link } from "@/constants/links";
import { Button } from "@/components/ui/button";
import { staggerContainer, staggerItem } from "@/components/motion/variants";
import Reveal from "@/components/motion/Reveal";

const websiteSteps = [
  {
    num: "১",
    icon: ShoppingBag,
    title: "কম্বো সিলেক্ট করুন",
    desc: "কাতান বা হাফ সিল্কের মধ্যে পছন্দের শাড়ি ও কালার বেছে 'অর্ডার' বাটনে ক্লিক করুন।",
  },
  {
    num: "২",
    icon: MapPin,
    title: "ঠিকানা পূরণ করুন",
    desc: "লগইন ছাড়াই আপনার নাম, মোবাইল নম্বর এবং জেলা ও থানার সঠিক ঠিকানা দিন।",
  },
  {
    num: "৩",
    icon: CheckCircle2,
    title: "অর্ডার নিশ্চিত করুন",
    desc: "কোনো অগ্রিম পেমেন্ট ছাড়াই ১-ক্লিকে ক্যাশ অন ডেলিভারিতে অর্ডার সম্পন্ন করুন।",
  },
  {
    num: "৪",
    icon: Truck,
    title: "পণ্য বুঝে নিন",
    desc: "সারাদেশে দ্রুততম হোম ডেলিভারিতে শাড়ি ও কম্বো সামগ্রী দেখে মূল্য পরিশোধ করুন।",
  },
];

const inboxSteps = [
  {
    num: "১",
    icon: Camera,
    title: "পছন্দের কম্বো বাছুন",
    desc: "পছন্দের শাড়ির ছবি স্ক্রিনশট নিন অথবা পণ্যের লিংক কপি করুন।",
  },
  {
    num: "২",
    icon: Send,
    title: "ইনবক্সে মেসেজ পাঠান",
    desc: "আমাদের ফেসবুক পেজে বা হোয়াটসঅ্যাপ নম্বরে সরাসরি মেসেজ দিন।",
  },
  {
    num: "৩",
    icon: MapPin,
    title: "তথ্য ও ঠিকানা দিন",
    desc: "আপনার নাম, সক্রিয় ফোন নম্বর এবং পূর্ণাঙ্গ ডেলিভারি ঠিকানা জানান।",
  },
  {
    num: "৪",
    icon: Truck,
    title: "ক্যাশ অন ডেলিভারি",
    desc: "স্টিডফাস্ট কুরিয়ারের মাধ্যমে সারাদেশে হোম ডেলিভারিতে পণ্য গ্রহণ করুন।",
  },
];

export default function HowToOrder() {
  const [activeTab, setActiveTab] = useState<"website" | "inbox">("website");

  const currentSteps = activeTab === "website" ? websiteSteps : inboxSteps;

  return (
    <div id="how-to-order" className="bg-background border-t border-border/60 scroll-mt-16 sm:scroll-mt-20">
      <section className="px-4 sm:px-8 py-12 md:py-16 container mx-auto">

        <Reveal>
          <SectionLabel text="সহজ অর্ডার নির্দেশিকা" />

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
                অর্ডার করার সহজ নিয়ম
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                চন্দ্রিকা থেকে আপনি ওয়েবসাইটে সরাসরি অথবা ইনবক্স/হোয়াটসঅ্যাপে পছন্দমতো উপায়ে অর্ডার করতে পারেন।
              </p>
            </div>

            {/* Toggle Tabs */}
            <div className="flex items-center p-1 bg-muted/60 rounded-2xl border border-border/80 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setActiveTab("website")}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === "website"
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {activeTab === "website" && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute inset-0 bg-primary rounded-xl shadow-xs"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  <span>ওয়েবসাইটে অর্ডার (সুপার ফাস্ট)</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("inbox")}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === "inbox"
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {activeTab === "inbox" && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute inset-0 bg-primary rounded-xl shadow-xs"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  <span>মেসেঞ্জার / হোয়াটসঅ্যাপে</span>
                </span>
              </button>
            </div>
          </div>
        </Reveal>

        {/* Steps Grid with AnimatePresence */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            variants={staggerContainer(0.07, 0.02)}
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
          >
            {currentSteps.map((step) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.num + step.title}
                  variants={staggerItem}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className="group relative flex flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:border-secondary/50 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-secondary/20 group-hover:text-secondary-foreground transition-colors">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-serif text-lg font-bold text-secondary/70">
                        ধাপ {step.num}
                      </span>
                    </div>

                    <h3 className="font-sans text-sm font-bold text-foreground mb-1.5">
                      {step.title}
                    </h3>
                    <p className="font-sans text-xs leading-relaxed text-muted-foreground">
                      {step.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Action Banner */}
        <Reveal delay={0.15} className="mt-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-secondary/10 border border-secondary/20">
            <div className="flex items-center gap-3 text-left">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-secondary-foreground shrink-0">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="font-sans text-xs sm:text-sm font-bold text-foreground">
                  {activeTab === "website"
                    ? "ওয়েবসাইটে অর্ডার করতে কোনো অ্যাকাউন্টের প্রয়োজন নেই!"
                    : "যেকোনো সহায়তার জন্য সরাসরি আমাদের সাথে চ্যাট করুন"}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {activeTab === "website"
                    ? "পছন্দের শাড়ি সিলেক্ট করে ১-মিনিটেই অর্ডার কনফার্ম করুন।"
                    : "আমাদের কাস্টমার কেয়ার প্রতিনিধি আপনাকে সর্বাত্মক সহায়তা করবেন।"}
                </p>
              </div>
            </div>

            {activeTab === "website" ? (
              <Link href="/products" prefetch={true} className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto bg-primary hover:bg-primary/95 text-primary-foreground text-xs gap-2 rounded-xl h-10 px-5 cursor-pointer shadow-xs whitespace-nowrap active:scale-97">
                  <span>কালেকশন দেখুন</span>
                  <ArrowRight className="h-3.5 w-3.5 text-secondary" />
                </Button>
              </Link>
            ) : (
              <a href={WHATSAPP_Link} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white text-xs gap-2 rounded-xl h-10 px-5 cursor-pointer shadow-xs whitespace-nowrap active:scale-97">
                  <MessageCircle className="h-4 w-4" />
                  <span>হোয়াটসঅ্যাপে মেসেজ দিন</span>
                </Button>
              </a>
            )}
          </div>
        </Reveal>
      </section>
    </div>
  );
}

function SectionLabel({ text }: { text: string }) {
  return (
    <div className="mb-2.5 flex items-center gap-2.5">
      <div className="h-[1px] w-7 bg-secondary" />
      <span className="font-sans text-[10px] tracking-[0.3em] text-secondary uppercase font-semibold">
        {text}
      </span>
    </div>
  );
}
