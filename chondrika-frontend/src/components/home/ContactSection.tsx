"use client";

import { Clock1Icon, Clock4Icon } from "lucide-react";

// ─────────────────────────────────────────────
//  চন্দ্রিকা — Contact Section
//  Replace the href values and phone number
//  before going live.
// ─────────────────────────────────────────────

const channels = [
  {
    id: "messenger",
    name: "Facebook Messenger",
    handle: "@ChondrikaOfficial",
    desc: "অর্ডার দিন, রঙ বাছুন, দাম জানুন — সরাসরি Messenger-এ।",
    cta: "মেসেজ করুন",
    href: "https://m.me/ChondrikaOfficial",
    bottomBar: "#0084FF",
    iconBg: "rgba(0,132,255,0.15)",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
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
    name: "Instagram DM",
    handle: "@ChondrikaOfficial",
    desc: "ছবি দেখুন, রঙ পছন্দ করুন, সরাসরি DM-এ অর্ডার করুন।",
    cta: "DM করুন",
    href: "https://instagram.com/ChondrikaOfficial",
    bottomBar: "linear-gradient(90deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)",
    iconBg: "rgba(220,39,67,0.15)",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
        <defs>
          <linearGradient id="ig" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F09433" />
            <stop offset="0.25" stopColor="#E6683C" />
            <stop offset="0.5" stopColor="#DC2743" />
            <stop offset="0.75" stopColor="#CC2366" />
            <stop offset="1" stopColor="#BC1888" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="20" height="20" rx="5" fill="url(#ig)" />
        <circle cx="12" cy="12" r="4.5" stroke="#fff" strokeWidth="1.5" fill="none" />
        <circle cx="17" cy="7" r="1" fill="#fff" />
      </svg>
    ),
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    handle: "+880 1X-XXXX-XXXX",   // ← replace with real number
    desc: "দ্রুত অর্ডার বা জরুরি প্রশ্নের জন্য WhatsApp-এ নক করুন।",
    cta: "চ্যাট করুন",
    href: "https://wa.me/8801XXXXXXXXX", // ← replace with real number
    bottomBar: "#25D366",
    iconBg: "rgba(37,211,102,0.15)",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#25D366" />
        <path
          d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"
          fill="#fff"
        />
      </svg>
    ),
  },
  {
    id: "tiktok",
    name: "TikTok",
    handle: "@ChondrikaOfficial",
    desc: "আমাদের রিলস দেখুন, কমেন্ট করুন বা DM-এ অর্ডার করুন।",
    cta: "ফলো করুন",
    href: "https://tiktok.com/@ChondrikaOfficial",
    bottomBar: "#EE1D52",
    iconBg: "rgba(238,29,82,0.15)",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
        <path
          d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.95a8.16 8.16 0 0 0 4.77 1.52V7.01a4.85 4.85 0 0 1-1-.32z"
          fill="#EE1D52"
        />
        <path
          d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.95a8.16 8.16 0 0 0 4.77 1.52V7.01a4.85 4.85 0 0 1-1-.32z"
          fill="#69C9D0"
          opacity="0.4"
        />
      </svg>
    ),
  },
];

// ── Arrow icon ───────────────────────────────
function ArrowRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C9A55A" strokeWidth="2" aria-hidden="true">
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}

// ── Clock icon ───────────────────────────────
function ClockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9A55A" strokeWidth="1.5" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}

// ── Channel Card ─────────────────────────────
const ChannelCard = ({ channel }) => {
  return (
    <a
      href={channel.href}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex flex-col gap-3 rounded-2xl p-5 overflow-hidden
                 border border-white/10 bg-white/5
                 hover:bg-white/10 hover:border-[#C9A55A]/40
                 transition-all duration-200 hover:-translate-y-1 no-underline"
    >
      {/* Bottom bar accent on hover */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        style={{ background: channel.bottomBar }}
      />

      {/* Icon */}
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: channel.iconBg }}
      >
        {channel.icon}
      </div>

      {/* Body */}
      <div className="flex-1">
        <p className="text-sm font-semibold text-white mb-0.5">{channel.name}</p>
        <p className="text-[11px] text-white/40 mb-2">{channel.handle}</p>
        <p className="text-xs text-white/60 leading-relaxed hidden sm:block">{channel.desc}</p>
      </div>

      {/* CTA row */}
      <div className="flex items-center justify-between border-t border-white/[0.08] pt-3 mt-1">
        <span className="text-[11px] text-[#C9A55A] tracking-wide">{channel.cta}</span>
        <ArrowRight />
      </div>
    </a>
  );
}

// ── Contact Section ──────────────────────────
const ContactSection = () => {
  return (
    <div className="bg-primary/90">
      <section className=" px-6 py-14 sm:px-8 sm:py-16 container mx-auto">

      {/* Eyebrow */}
      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-7 h-px bg-[#C9A55A]" />
        <span className="text-[11px] tracking-[3px] uppercase text-[#C9A55A]">
          যোগাযোগ করুন
        </span>
      </div>

      {/* Heading */}
      <h2 className="text-3xl sm:text-4xl font-semibold text-white leading-snug mb-3">
        আমাদের সাথে{" "}
        <span className="text-[#C9A55A]">কথা বলুন</span>
      </h2>

      {/* Subtitle */}
      <p className="text-sm text-white/55 leading-relaxed max-w-lg mb-10">
        অর্ডার, রঙ বা কম্বো নিয়ে যেকোনো প্রশ্ন — আপনার পছন্দের প্ল্যাটফর্মে মেসেজ করুন।
        আমরা দ্রুত সাড়া দিই।
      </p>

      {/* Channel Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-10">
        {channels.map((ch) => (
          <ChannelCard key={ch.id} channel={ch} />
        ))}
      </div>

      {/* Response time strip */}
      <div className="flex items-center gap-3 bg-[#C9A55A]/[0.08] justify-center border border-[#C9A55A]/20 rounded-xl px-5 py-4">
        <Clock4Icon className="text-white/60"/>
        <p className="text-xs text-white/60 leading-relaxed">
          সাধারণত{" "}
          <strong className="text-[#C9A55A] font-semibold">১–২ ঘণ্টার মধ্যে</strong>{" "}
          সাড়া দেওয়া হয় 
        </p>
      </div>

    </section>
    </div>
  );
}

export default ContactSection;