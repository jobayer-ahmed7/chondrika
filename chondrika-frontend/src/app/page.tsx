"use client";

import { useState } from "react";
import {
  MessageCircle,
  Star,
  Sparkles,
  ExternalLink,
  X,
  ShoppingBag,
} from "lucide-react";
import Image from "next/image";

/* ─────────────────────────────────────────────
   Product data
───────────────────────────────────────────── */
const products = [
  {
    id: 1,
    name: "Jamdani Saree",
    nameBn: "জামদানি শাড়ি",
    price: "৳ 4,500",
    tag: "Bestseller",
    description:
      "Hand-woven with finest muslin thread and intricate floral motifs. A timeless classic.",
    emoji: "🌸",
    stars: 5,
  },
  {
    id: 2,
    name: "Rajshahi Silk",
    nameBn: "রাজশাহী সিল্ক",
    price: "৳ 7,200",
    tag: "New Arrival",
    description:
      "Pure Rajshahi silk with traditional geometric patterns. Smooth, lustrous, and luxurious.",
    emoji: "✨",
    stars: 5,
  },
  {
    id: 3,
    name: "Tant Cotton",
    nameBn: "তাঁত শাড়ি",
    price: "৳ 2,800",
    tag: "Popular",
    description:
      "Lightweight cotton tant — perfect for everyday elegance. Breathable and comfortable.",
    emoji: "🌿",
    stars: 4,
  },
  {
    id: 4,
    name: "Bridal Banarasi",
    nameBn: "ব্রাইডাল বেনারসি",
    price: "৳ 18,500",
    tag: "Premium",
    description:
      "Luxurious Banarasi with intricate zari work. Make your special day unforgettable.",
    emoji: "👑",
    stars: 5,
  },
  {
    id: 5,
    name: "Muslin Saree",
    nameBn: "মসলিন শাড়ি",
    price: "৳ 6,200",
    tag: "Heritage",
    description:
      "Bangladesh's finest muslin — light as air, rich in history. A true heritage piece.",
    emoji: "🪷",
    stars: 5,
  },
  {
    id: 6,
    name: "Katan Silk",
    nameBn: "কাতান সিল্ক",
    price: "৳ 9,800",
    tag: "Exclusive",
    description:
      "Pure katan silk with hand-embroidered border detailing. Elegance redefined.",
    emoji: "💜",
    stars: 5,
  },
];

const FB_PAGE = "https://web.facebook.com/ChondrikaOfficial";
const FB_PAGE2 = "https://web.facebook.com/ChondrikaOfficial";

/* ─────────────────────────────────────────────
   Tag colour mapping (using CSS vars / tailwind)
───────────────────────────────────────────── */
const tagStyle: Record<string, string> = {
  Bestseller: "bg-secondary text-secondary-foreground",
  "New Arrival": "bg-primary text-primary-foreground",
  Popular: "bg-accent text-accent-foreground",
  Premium: "bg-destructive text-destructive-foreground",
  Heritage: "bg-secondary text-secondary-foreground",
  Exclusive: "bg-primary text-primary-foreground",
};

/* ═════════════════════════════════════════════
   Main page component
═════════════════════════════════════════════ */
export default function Home() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<
    (typeof products)[0] | null
  >(null);

  function openOrder(product: (typeof products)[0]) {
    setSelectedProduct(product);
    setDialogOpen(true);
  }

  function goToFacebook() {
    window.open(FB_PAGE, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ── Navbar ──────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-border bg-primary text-primary-foreground shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-secondary-foreground font-serif text-lg font-bold">
              <Image
                src="/nav_logo.png"
                alt="Chondrika Logo"
                width={36}
                height={36}
                className="rounded-full"
              />
            </div>
            <div>
              <p className="font-sans text-base font-semibold tracking-widest">
                CHONDRIKA
              </p>
              <p className="font-serif text-[10px] text-primary-foreground/60 -mt-0.5">
                চন্দ্রিকা
              </p>
            </div>
          </div>
          <a
            href={FB_PAGE}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 text-secondary-foreground text-xs font-semibold transition hover:opacity-90"
          >
            {/* <Facebook size={13} /> */}
            Follow Us
          </a>
        </div>
      </header>

      {/* ── Hero ────────────────────────────────── */}
      <section className="border-b border-border bg-primary px-4 py-16 text-center text-primary-foreground">
        <div className="mx-auto max-w-2xl space-y-5">
          <div className="flex items-center justify-center gap-3">
            <div className="h-px w-10 bg-secondary" />
            <span className="font-sans text-[11px] tracking-[0.2em] text-secondary">
              PURE BENGALI HERITAGE
            </span>
            <div className="h-px w-10 bg-secondary" />
          </div>

          <h1 className="font-serif text-5xl font-light leading-tight md:text-6xl">
            The Art of the
            <br />
            <em className="font-semibold not-italic text-secondary">
              Sacred Drape
            </em>
          </h1>

          <p className="font-serif text-lg text-primary-foreground/70">
            ঐতিহ্য আর আধুনিকতার অপূর্ব মেলবন্ধন
          </p>
          <p className="font-sans text-sm text-primary-foreground/50">
            A wonderful blend of tradition and modernity
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#collections"
              className="rounded-full bg-secondary px-6 py-2.5 text-sm font-semibold text-secondary-foreground shadow-sm transition hover:opacity-90"
            >
              Explore Collection
            </a>
            <a
              href={FB_PAGE}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full border border-primary-foreground/30 px-6 py-2.5 text-sm text-primary-foreground/80 transition hover:border-secondary hover:text-secondary"
            >
              {/* <Facebook size={14} /> */}
              Message on Facebook
            </a>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap items-center justify-center gap-8 border-t border-primary-foreground/10 pt-8">
            {[
              ["500+", "Saree Designs"],
              ["10K+", "Happy Customers"],
              ["100%", "Handcrafted"],
            ].map(([num, label]) => (
              <div key={label} className="text-center">
                <p className="font-serif text-3xl font-semibold text-secondary">
                  {num}
                </p>
                <p className="mt-0.5 font-sans text-[11px] uppercase tracking-widest text-primary-foreground/50">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Notice Banner ──────────────────────── */}
      <div className="bg-secondary px-4 py-3 text-center text-secondary-foreground">
        <p className="font-sans text-sm font-medium">
          <MessageCircle className="mr-1.5 inline-block" size={14} />
          To place an order, simply message us on Facebook — we reply within
          hours!
          <a
            href={FB_PAGE}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2 underline underline-offset-2 hover:opacity-75"
          >
            Message Now →
          </a>
        </p>
      </div>

      {/* ── Product Cards ───────────────────────── */}
      <section id="collections" className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-10 text-center">
          <div className="mb-3 flex items-center justify-center gap-3">
            <div className="h-px w-8 bg-border" />
            <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              Our Sarees
            </span>
            <div className="h-px w-8 bg-border" />
          </div>
          <h2 className="font-serif text-4xl font-light text-foreground">
            Curated Collections
          </h2>
          <p className="mt-2 font-sans text-sm text-muted-foreground">
            Each saree tells a story — woven with heritage, worn with pride.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOrder={() => openOrder(product)}
            />
          ))}
        </div>
      </section>

      {/* ── Why Chondrika ───────────────────────── */}
      <section className="border-y border-border bg-muted px-4 py-14">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-8 text-center font-serif text-3xl font-light text-foreground">
            Why Choose Chondrika?
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: "🛡️",
                title: "100% Authentic",
                desc: "Every saree is hand-verified for quality.",
              },
              {
                icon: "🚚",
                title: "Fast Delivery",
                desc: "Nationwide delivery in 3–5 business days.",
              },
              {
                icon: "🤝",
                title: "Artisan Woven",
                desc: "Supporting local weavers across Bangladesh.",
              },
              {
                icon: "↩️",
                title: "Easy Returns",
                desc: "7-day hassle-free return policy.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-lg border border-border bg-card p-5 shadow-sm"
              >
                <p className="mb-2 text-2xl">{f.icon}</p>
                <p className="font-serif text-base font-semibold text-card-foreground">
                  {f.title}
                </p>
                <p className="mt-1 font-sans text-xs text-muted-foreground leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────── */}
      <section className="bg-primary px-4 py-14 text-center text-primary-foreground">
        <div className="mx-auto max-w-lg space-y-4">
          <Sparkles className="mx-auto text-secondary" size={28} />
          <h2 className="font-serif text-3xl font-light">Ready to Order?</h2>
          <p className="font-sans text-sm text-primary-foreground/70">
            Browse our collection and message us directly on Facebook.
            We&apos;re happy to help you find the perfect saree.
          </p>
          <a
            href={FB_PAGE}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-secondary px-7 py-3 font-sans text-sm font-bold text-secondary-foreground shadow-md transition hover:opacity-90"
          >
            {/* <Facebook size={16} /> */}
            Message Us on Facebook
          </a>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────── */}
      <footer className="border-t border-border bg-card px-4 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 text-center sm:flex-row sm:justify-between">
          <div className="flex gap-4">
            <a
              href={FB_PAGE}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 font-sans text-xs text-muted-foreground hover:text-foreground transition"
            >
              {/* <Facebook size={13} /> */} Facebook
            </a>
            <a
              href="https://www.instagram.com/chondrikaofficial"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 font-sans text-xs text-muted-foreground hover:text-foreground transition"
            >
              {/* <Instagram size={13} /> */} Instagram
            </a>
            <a
              href="https://wa.me/8801571082103"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 font-sans text-xs text-muted-foreground hover:text-foreground transition"
            >
              WhatsApp
            </a>
          </div>

          <div>
            <p className="font-sans text-sm font-semibold tracking-widest text-foreground">
              CHONDRIKA
            </p>
            <p className="font-serif text-sm text-muted-foreground">
              চন্দ্রিকা —{" "}
              <a
                href="https://jobayerahmed.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                Developed by Jobayer Ahmed
              </a>{" "}
            </p>
          </div>

          <p className="font-sans text-xs text-muted-foreground">
            © 2025 Chondrika. All rights reserved.
          </p>
        </div>
      </footer>

      {/* ── Order Dialog ────────────────────────── */}
      {dialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-sm"
          onClick={() => setDialogOpen(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close */}
            <button
              onClick={() => setDialogOpen(false)}
              className="absolute right-4 top-4 rounded-md p-1 text-muted-foreground hover:text-foreground transition"
            >
              <X size={18} />
            </button>

            {/* Product summary */}
            <div className="mb-5 flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-primary text-3xl">
                {selectedProduct?.emoji}
              </div>
              <div>
                <p className="font-serif text-xs text-muted-foreground">
                  {selectedProduct?.nameBn}
                </p>
                <p className="font-serif text-lg font-semibold text-card-foreground">
                  {selectedProduct?.name}
                </p>
                <p className="font-sans text-base font-bold text-primary">
                  {selectedProduct?.price}
                </p>
              </div>
            </div>

            <div className="mb-5 rounded-lg border border-border bg-muted px-4 py-3">
              <p className="font-sans text-xs text-muted-foreground leading-relaxed">
                We currently accept orders through our{" "}
                <strong className="text-foreground">Facebook page</strong>.
                Click the button below to message us with the saree name and
                your details. We&apos;ll get back to you shortly! 🙏
              </p>
            </div>

            {/* Steps */}
            <div className="mb-5 space-y-2">
              {[
                // "Click: "Message on Facebook below",
                `Send: "I want to order ${selectedProduct?.name}"`,
                "Share your size & delivery address",
                "We confirm & arrange delivery!",
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-sans text-[10px] font-bold">
                    {i + 1}
                  </span>
                  <p className="font-sans text-xs text-muted-foreground leading-relaxed pt-0.5">
                    {step}
                  </p>
                </div>
              ))}
            </div>

            <button
              onClick={goToFacebook}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 font-sans text-sm font-bold text-primary-foreground shadow-sm transition hover:opacity-90"
            >
              {/* <Facebook size={16} /> */}
              Message on Facebook
              <ExternalLink size={13} className="opacity-70" />
            </button>

            <button
              onClick={() => setDialogOpen(false)}
              className="mt-2.5 w-full rounded-full border border-border py-2.5 font-sans text-xs text-muted-foreground transition hover:text-foreground"
            >
              Maybe Later
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Product Card sub-component
───────────────────────────────────────────── */
function ProductCard({
  product,
  onOrder,
}: {
  product: (typeof products)[0];
  onOrder: () => void;
}) {
  return (
    <div className="group flex flex-col rounded-xl border border-border bg-card shadow-sm transition-all hover:shadow-md hover:border-secondary">
      {/* Image area */}
      <div className="relative flex h-48 items-center justify-center rounded-t-xl bg-primary">
        <span className="text-6xl drop-shadow-lg transition-transform group-hover:scale-110">
          {product.emoji}
        </span>
        {/* Tag */}
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 font-sans text-[10px] font-semibold tracking-wide ${tagStyle[product.tag]}`}
        >
          {product.tag}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <p className="font-serif text-[11px] text-muted-foreground">
          {product.nameBn}
        </p>
        <h3 className="font-serif text-lg font-semibold text-card-foreground">
          {product.name}
        </h3>

        {/* Stars */}
        <div className="mt-1 flex gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              size={11}
              className={
                i < product.stars
                  ? "fill-secondary text-secondary"
                  : "fill-border text-border"
              }
            />
          ))}
        </div>

        <p className="mt-2 font-sans text-xs leading-relaxed text-muted-foreground flex-1">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between">
          <p className="font-serif text-xl font-bold text-primary">
            {product.price}
          </p>
          <button
            onClick={onOrder}
            className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 font-sans text-xs font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 active:scale-95"
          >
            <ShoppingBag size={12} />
            Order Now
          </button>
        </div>
      </div>
    </div>
  );
}
