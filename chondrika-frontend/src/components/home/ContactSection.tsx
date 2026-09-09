"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  Clock,
  PhoneCall,
  Check,
  Copy,
  ArrowUpRight,
  ShieldCheck,
  Truck,
  HeartHandshake,
} from "lucide-react";
import {
  FB_PAGE_Link,
  INSTAGRAM_Link,
  WHATSAPP_Link,
} from "@/constants/links";
import { trackContact } from "@/lib/pixel";
import Reveal from "@/components/motion/Reveal";
import { StaggerContainer, StaggerItem } from "@/components/motion/Stagger";

interface ContactChannel {
  id: string;
  name: string;
  handle: string;
  badge: string;
  desc: string;
  ctaText: string;
  href: string;
  iconBg: string;
  isExternal: boolean;
  icon: React.ReactNode;
}

const contactChannels: ContactChannel[] = [
  {
    id: "whatsapp",
    name: "হোয়াটসঅ্যাপ (WhatsApp)",
    handle: "+880 1571-082103",
    badge: "সবচেয়ে দ্রুত",
    desc: "কম্বোর ছবি, রঙ বা যেকোনো তথ্যের জন্য সরাসরি চ্যাট করুন।",
    ctaText: "হোয়াটসঅ্যাপে চ্যাট",
    href: WHATSAPP_Link,
    iconBg: "rgba(37,211,102,0.12)",
    isExternal: true,
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-6 w-6"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" fill="#25D366" />
        <path
          d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"
          fill="#fff"
        />
      </svg>
    ),
  },
  {
    id: "messenger",
    name: "ফেসবুক মেসেঞ্জার",
    handle: "@ChondrikaOfficial",
    badge: "২৪/৭ সক্রিয়",
    desc: "অর্ডার কনফার্মেশন ও ডেলিভারি আপডেটের জন্য মেসেজ দিন।",
    ctaText: "মেসেজ পাঠান",
    href: FB_PAGE_Link,
    iconBg: "rgba(0,132,255,0.12)",
    isExternal: true,
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-6 w-6"
        aria-hidden="true"
      >
        <path
          d="M12 2C6.477 2 2 6.145 2 11.259c0 2.824 1.27 5.348 3.29 7.103V22l3.007-1.653c.803.222 1.654.341 2.703.341 5.523 0 10-4.145 10-9.259S17.523 2 12 2z"
          fill="#0084FF"
        />
        <path
          d="M13.07 14.219l-2.54-2.704-4.957 2.704 5.451-5.786 2.604 2.704 4.893-2.704-5.451 5.786z"
          fill="#fff"
        />
      </svg>
    ),
  },
  {
    id: "instagram",
    name: "ইনস্টাগ্রাম DM",
    handle: "@ChondrikaOfficial",
    badge: "নতুন কালেকশন",
    desc: "শাড়ির রিলস, গ্রাহক রিভিউ ও ফটো দেখতে ফলো করুন।",
    ctaText: "ইনস্টাগ্রামে ভিজিট",
    href: INSTAGRAM_Link,
    iconBg: "rgba(225,48,108,0.12)",
    isExternal: true,
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-6 w-6"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="ig-grad-clean"
            x1="2"
            y1="22"
            x2="22"
            y2="2"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#F09433" />
            <stop offset="0.25" stopColor="#E6683C" />
            <stop offset="0.5" stopColor="#DC2743" />
            <stop offset="0.75" stopColor="#CC2366" />
            <stop offset="1" stopColor="#BC1888" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="20" height="20" rx="5" fill="url(#ig-grad-clean)" />
        <circle
          cx="12"
          cy="12"
          r="4.5"
          stroke="#fff"
          strokeWidth="1.5"
          fill="none"
        />
        <circle cx="17" cy="7" r="1" fill="#fff" />
      </svg>
    ),
  },
  {
    id: "phone",
    name: "হটলাইন সাপোর্ট",
    handle: "+880 1571-082103",
    badge: "সকাল ৯টা - রাত ১১টা",
    desc: "জরুরি প্রয়োজনে সরাসরি কল করে পরামর্শ নিন।",
    ctaText: "সরাসরি কল দিন",
    href: "tel:+8801571082103",
    iconBg: "rgba(201,165,90,0.15)",
    isExternal: false,
    icon: <PhoneCall className="h-6 w-6 text-secondary" />,
  },
];

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const phoneNumber = "+8801571082103";

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(phoneNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="contact" className="py-12 sm:py-16 scroll-mt-16 sm:scroll-mt-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Eyebrow and Heading with Reveal */}
        <Reveal>
          <div className="mb-8 sm:mb-12">
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="h-px w-7 bg-secondary" />
              <span className="font-sans text-[10px] tracking-[0.3em] text-secondary uppercase">
                যোগাযোগ ও সহায়তা
              </span>
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
                  আমাদের সাথে <span className="text-secondary">কথা বলুন</span>
                </h2>
                <p className="font-sans text-xs sm:text-sm text-muted-foreground mt-2 max-w-xl leading-relaxed">
                  শাড়ির কম্বো পছন্দ, ফেব্রিক যাচাই বা ডেলিভারি তথ্য — আপনার পছন্দের প্ল্যাটফর্মে মেসেজ দিন।
                </p>
              </div>

              {/* Live Response Pill */}
              <div className="inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary/10 px-3.5 py-1.5 text-xs text-foreground self-start md:self-auto">
                <Clock className="h-3.5 w-3.5 text-secondary" />
                <span>গড় রেসপন্স টাইম: <strong className="text-secondary font-semibold">৫–১৫ মিনিট</strong></span>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Channel Cards Grid with Stagger Container */}
        <StaggerContainer
          staggerTime={0.07}
          className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-8"
        >
          {contactChannels.map((channel) => (
            <StaggerItem key={channel.id}>
              <motion.a
                href={channel.href}
                target={channel.isExternal ? "_blank" : undefined}
                rel={channel.isExternal ? "noopener noreferrer" : undefined}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (channel.id === "whatsapp" || channel.id === "messenger") {
                    trackContact(channel.id);
                  }
                }}
                className="group relative flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-secondary/60 hover:shadow-lg hover:shadow-primary/5 h-full"
              >
                {/* Top Row: Icon + Badge */}
                <div>
                  <div className="flex items-center gap-2 justify-between mb-4">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-108"
                      style={{ background: channel.iconBg }}
                    >
                      {channel.icon}
                    </div>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-medium text-foreground/80 border border-border ">
                      {channel.badge}
                    </span>
                  </div>

                  <h3 className="font-sans text-base font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                    {channel.name}
                  </h3>
                  <p className="font-mono text-xs text-muted-foreground mb-2 tracking-wide">
                    {channel.handle}
                  </p>
                  <p className="font-sans text-xs text-muted-foreground leading-relaxed line-clamp-2 mb-4">
                    {channel.desc}
                  </p>
                </div>

                {/* Bottom Action Trigger */}
                <div className="flex items-center justify-between pt-3 border-t border-border/60 mt-auto">
                  <span className="text-xs font-medium text-secondary group-hover:underline">
                    {channel.ctaText}
                  </span>
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:bg-secondary group-hover:text-secondary-foreground">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </motion.a>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Bottom Utility Strip & Assurances with Reveal */}
        <Reveal delay={0.1}>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card p-4 sm:p-5">
            {/* Quick Hotline action */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium text-muted-foreground">
                সরাসরি কল করতে চান?
              </span>
              <a
                href="tel:+8801571082103"
                className="font-mono text-xs font-semibold text-foreground hover:text-primary"
              >
                +880 1571-082103
              </a>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={handleCopyPhone}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/60 px-2.5 py-1 text-[11px] font-medium text-foreground hover:bg-muted transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" />
                    <span className="text-emerald-600">কপি হয়েছে!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 text-muted-foreground" />
                    <span>নম্বর কপি</span>
                  </>
                )}
              </motion.button>
            </div>

            {/* Key Assurances */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-muted-foreground border-t md:border-t-0 border-border/60 pt-3 md:pt-0 w-full md:w-auto">
              <div className="flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-secondary" />
                <span>সারাদেশে হোম ডেলিভারি</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-secondary" />
                <span>ক্যাশ অন ডেলিভারি</span>
              </div>
              <div className="flex items-center gap-1.5">
                <HeartHandshake className="h-3.5 w-3.5 text-secondary" />
                <span>সহজ এক্সচেঞ্জ</span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}