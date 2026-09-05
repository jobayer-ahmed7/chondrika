import Link from "next/link";
import Image from "next/image";
import {
  FacebookIcon,
  InstagramIcon,
  TiktokIcon,
  WhatsappIcon,
} from "@/assets/icons";
import {
  FB_PAGE_Link,
  INSTAGRAM_Link,
  TIKTOK_Link,
  WHATSAPP_Link,
  DEVELOPER_WEBSITE_Link,
} from "@/constants/links";
import {
  Phone,
  Mail,
  MapPin,
  Truck,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { StaggerContainer, StaggerItem } from "@/components/motion/Stagger";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-primary text-primary-foreground border-t border-secondary/20 relative overflow-hidden">
      {/* Decorative Top Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px bg-linear-to-r from-transparent via-secondary/40 to-transparent" />

      {/* Trust Badges Strip */}
      <div className="border-b border-primary-foreground/10 bg-primary-foreground/3">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <StaggerContainer
            staggerTime={0.08}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left"
          >
            <StaggerItem className="flex items-center justify-center md:justify-start gap-3.5">
              <div className="h-10 w-10 rounded-2xl bg-secondary/15 flex items-center justify-center text-secondary shrink-0">
                <Truck className="h-5 w-5" />
              </div>
              <div>
                <p className="font-sans text-xs font-bold text-secondary">
                  সারাদেশে ক্যাশ অন ডেলিভারি
                </p>
                <p className="text-[11px] text-primary-foreground/70">
                  হাতে পেয়ে দেখে মূল্য পরিশোধের সুবিধা
                </p>
              </div>
            </StaggerItem>

            <StaggerItem className="flex items-center justify-center md:justify-start gap-3.5">
              <div className="h-10 w-10 rounded-2xl bg-secondary/15 flex items-center justify-center text-secondary shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="font-sans text-xs font-bold text-secondary">
                  ১০০% কোয়ালিটি
                </p>
                <p className="text-[11px] text-primary-foreground/70">
                  ঐতিহ্যবাহী নিখুঁত কারুকাজ ও সেরা কাপড়
                </p>
              </div>
            </StaggerItem>

            <StaggerItem className="flex items-center justify-center md:justify-start gap-3.5">
              <div className="h-10 w-10 rounded-2xl bg-secondary/15 flex items-center justify-center text-secondary shrink-0">
                <RotateCcw className="h-5 w-5" />
              </div>
              <div>
                <p className="font-sans text-xs font-bold text-secondary">
                  সহজ রিটার্ন ও সাপোর্ট
                </p>
                <p className="text-[11px] text-primary-foreground/70">
                  দ্রুততম কাস্টমার কেয়ার ও রিপ্লেসমেন্ট সেবা
                </p>
              </div>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <StaggerContainer
          staggerTime={0.07}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10"
        >
          {/* Column 1: Brand Info (5 cols) */}
          <StaggerItem className="lg:col-span-5 space-y-4">
            <Link href="/" prefetch={true} className="inline-flex items-center gap-2.5 group">
              <div className="relative h-10 w-10 rounded-full overflow-hidden ring-2 ring-secondary/40 group-hover:ring-secondary transition-all">
                <Image
                  src="/logo.png"
                  alt="Chondrika Logo"
                  fill
                  sizes="40px"
                  className="object-contain"
                />
              </div>
              <span className="font-serif text-2xl font-extrabold text-secondary tracking-tight">
                চন্দ্রিকা
              </span>
            </Link>

            <p className="text-xs leading-relaxed text-primary-foreground/75 max-w-sm">
              বাঙালির চিরায়ত রূপ ও ঐতিহ্যের মেলবন্ধনে খাঁটি কাতান ও আকর্ষণীয় হাফ সিল্ক শাড়ির অনন্য সমাহার। প্রতিটি নারীর বিশেষ মুহূর্তকে আভিজাত্যে সাজাতে আমাদের নিষ্ঠাবান নিবেদন।
            </p>

            {/* Social Icons */}
            <div className="pt-2">
              <span className="text-[11px] font-semibold text-secondary/90 uppercase tracking-wider block mb-2.5">
                আমাদের সাথে যুক্ত থাকুন
              </span>
              <div className="flex items-center gap-2.5">
                <a
                  href={FB_PAGE_Link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="h-9 w-9 rounded-xl bg-primary-foreground/5 hover:bg-secondary/20 flex items-center justify-center text-primary-foreground/70 hover:text-secondary border border-primary-foreground/10 hover:border-secondary/40 transition-all cursor-pointer active:scale-90"
                >
                  <FacebookIcon size={18} />
                </a>

                <a
                  href={INSTAGRAM_Link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="h-9 w-9 rounded-xl bg-primary-foreground/5 hover:bg-secondary/20 flex items-center justify-center text-primary-foreground/70 hover:text-secondary border border-primary-foreground/10 hover:border-secondary/40 transition-all cursor-pointer active:scale-90"
                >
                  <InstagramIcon size={18} />
                </a>

                <a
                  href={TIKTOK_Link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="h-9 w-9 rounded-xl bg-primary-foreground/5 hover:bg-secondary/20 flex items-center justify-center text-primary-foreground/70 hover:text-secondary border border-primary-foreground/10 hover:border-secondary/40 transition-all cursor-pointer active:scale-90"
                >
                  <TiktokIcon size={18} />
                </a>

                <a
                  href={WHATSAPP_Link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="h-9 w-9 rounded-xl bg-primary-foreground/5 hover:bg-emerald-500/20 flex items-center justify-center text-primary-foreground/70 hover:text-emerald-400 border border-primary-foreground/10 hover:border-emerald-500/40 transition-all cursor-pointer active:scale-90"
                >
                  <WhatsappIcon size={18} />
                </a>
              </div>
            </div>
          </StaggerItem>

          {/* Column 2: Quick Links (2 cols) */}
          <StaggerItem className="lg:col-span-2 space-y-3.5">
            <h3 className="font-sans text-xs font-bold text-secondary uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-secondary" />
              <span>কালেকশন</span>
            </h3>
            <ul className="space-y-2 text-xs text-primary-foreground/70">
              <li>
                <Link
                  href="/products"
                  prefetch={true}
                  className="hover:text-secondary transition-colors inline-flex items-center gap-1"
                >
                  <span>সকল কালেকশন</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=katan-silk"
                  prefetch={true}
                  className="hover:text-secondary transition-colors inline-flex items-center gap-1"
                >
                  <span>কাতান সিল্ক শাড়ি</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=half-silk"
                  prefetch={true}
                  className="hover:text-secondary transition-colors inline-flex items-center gap-1"
                >
                  <span>হাফ সিল্ক কম্বো</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  prefetch={true}
                  className="hover:text-secondary transition-colors inline-flex items-center gap-1"
                >
                  <span>শপিং কার্ট</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/customer"
                  prefetch={true}
                  className="hover:text-secondary transition-colors inline-flex items-center gap-1"
                >
                  <span>অর্ডার ট্র্যাকিং</span>
                </Link>
              </li>
            </ul>
          </StaggerItem>

          {/* Column 3: Customer Service (2 cols) */}
          <StaggerItem className="lg:col-span-2 space-y-3.5">
            <h3 className="font-sans text-xs font-bold text-secondary uppercase tracking-wider">
              সহায়তা ও সেবা
            </h3>
            <ul className="space-y-2 text-xs text-primary-foreground/70">
              <li>
                <Link
                  href="/#how-to-order"
                  prefetch={true}
                  className="hover:text-secondary transition-colors inline-flex items-center gap-1"
                >
                  <span>কিভাবে অর্ডার করবেন</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout"
                  prefetch={true}
                  className="hover:text-secondary transition-colors inline-flex items-center gap-1"
                >
                  <span>১-ক্লিক চেকআউট</span>
                </Link>
              </li>
              <li>
                <a
                  href={WHATSAPP_Link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-secondary transition-colors inline-flex items-center gap-1"
                >
                  <span>কাস্টমার কেয়ার</span>
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </a>
              </li>
              <li>
                <Link
                  href="/login"
                  prefetch={true}
                  className="hover:text-secondary transition-colors inline-flex items-center gap-1"
                >
                  <span>গ্রাহক লগইন</span>
                </Link>
              </li>
            </ul>
          </StaggerItem>

          {/* Column 4: Contact Info (3 cols) */}
          <StaggerItem className="lg:col-span-3 space-y-3.5">
            <h3 className="font-sans text-xs font-bold text-secondary uppercase tracking-wider">
              যোগাযোগ
            </h3>
            <ul className="space-y-2.5 text-xs text-primary-foreground/75">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-secondary shrink-0" />
                <a
                  href="tel:+8801571082103"
                  className="font-mono hover:text-secondary transition-colors"
                >
                  +880 1571-082103
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-secondary shrink-0" />
                <a
                  href="mailto:contact.chondrika@gmail.com"
                  className="hover:text-secondary transition-colors truncate"
                >
                  contact.chondrika@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-secondary shrink-0 mt-0.5" />
                <span>সিরাজগঞ্জ, বাংলাদেশ</span>
              </li>
            </ul>

            {/* Direct WhatsApp CTA Button */}
            <div className="pt-2">
              <a
                href={WHATSAPP_Link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 px-3 text-xs font-semibold shadow-md transition-all cursor-pointer active:scale-97"
              >
                <WhatsappIcon size={16} />
                <span>হোয়াটসঅ্যাপে মেসেজ দিন</span>
              </a>
            </div>
          </StaggerItem>
        </StaggerContainer>
      </div>

      {/* Bottom Legal & Developer Bar */}
      <div className="border-t border-primary-foreground/10 bg-black/20 py-4">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left text-[11px] text-primary-foreground/60">
          <p>
            © {currentYear} <strong>চন্দ্রিকা (Chondrika)</strong>। সর্বস্বত্ব সংরক্ষিত।
          </p>

          <p className="hidden md:block">
            কুরিয়ার পার্টনার: <strong>Steadfast Courier</strong> • ক্যাশ অন ডেলিভারি
          </p>

          <p>
            Developed with ❤️ by{" "}
            <a
              href={DEVELOPER_WEBSITE_Link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-secondary hover:underline font-semibold"
            >
              Jobayer Ahmed
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
