"use client";

import { useState } from "react";

// ── SVG Saree Illustration ───────────────────
function SareeIllustration({
  fill = "#7B5EA7",
  stroke = "#2A0D5C",
  accent = "#C9A55A",
  size = 60,
}) {
  const h = (size * 90) / 60;
  return (
    <svg
      width={size}
      height={h}
      viewBox="0 0 60 90"
      fill="none"
      aria-hidden="true"
    >
      <ellipse cx="30" cy="45" rx="18" ry="36" fill={fill} opacity="0.5" />
      <path
        d="M14 15 Q30 5 46 15 Q52 45 46 75 Q30 85 14 75 Q8 45 14 15Z"
        stroke={stroke}
        strokeWidth="0.8"
        fill="none"
      />
      <path
        d="M18 30 Q30 22 42 30"
        stroke={accent}
        strokeWidth="0.6"
        fill="none"
      />
      <path
        d="M16 50 Q30 42 44 50"
        stroke={accent}
        strokeWidth="0.6"
        fill="none"
      />
      <path
        d="M17 68 Q30 60 43 68"
        stroke={accent}
        strokeWidth="0.6"
        fill="none"
      />
    </svg>
  );
}

// ── Product Grid ─────────────────────────────
const products = [
  {
    name: "রয়েল পার্পল কম্বো",
    variant: "Katan Silk · ১৪ রং",
    price: "৳১,৩৫০",
    badge: "সেরা বিক্রি",
    bg: "#EDE8F5",
    fill: "#7B5EA7",
    stroke: "#2A0D5C",
    dots: ["#2A0D5C", "#C9A55A", "#7B5EA7", "#E8E0D0"],
  },
  {
    name: "গোল্ডেন ড্রিম কম্বো",
    variant: "Half Silk · ১৪ রং",
    price: "৳১,৪৫০",
    badge: null,
    bg: "#F7EDD5",
    fill: "#C9A55A",
    stroke: "#8B6020",
    dots: ["#C9A55A", "#8B6020", "#F7EDD5", "#2A0D5C"],
  },
  {
    name: "মেহেদি গ্রিন কম্বো",
    variant: "Katan Silk · ১৪ রং",
    price: "৳১,৩৫০",
    badge: null,
    bg: "#E8F0E8",
    fill: "#3B6D11",
    stroke: "#3B6D11",
    dots: ["#3B6D11", "#97C459", "#C9A55A", "#2A0D5C"],
  },
  {
    name: "রোজ পিংক কম্বো",
    variant: "Half Silk · ১৪ রং",
    price: "৳১,৪৫০",
    badge: null,
    bg: "#F5E8EE",
    fill: "#D4537E",
    stroke: "#993556",
    dots: ["#D4537E", "#F4C0D1", "#C9A55A", "#2A0D5C"],
  },
];

function ProductCard({ product }: { product: any }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`cursor-pointer overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 ${
        hovered ? "-translate-y-1 shadow-2xl shadow-primary/10" : ""
      }`}
    >
      {/* Image area */}
      <div
        style={{ background: product.bg }}
        className="relative flex h-[140px] items-center justify-center"
      >
        {product.badge && (
          <span className="absolute top-2 left-2 rounded bg-primary px-2 py-0.5 font-sans text-[8px] tracking-wider text-secondary uppercase">
            {product.badge}
          </span>
        )}
        <div
          className={`transition-transform duration-500 ${
            hovered ? "scale-106" : "scale-100"
          }`}
        >
          <SareeIllustration
            fill={product.fill}
            stroke={product.stroke}
            accent="#C9A55A"
            size={58}
          />
        </div>
      </div>

      {/* Info */}
      <div className="p-3.5 pt-2.5">
        <p className="mb-0.5 font-sans text-[13px] font-semibold text-foreground">
          {product.name}
        </p>
        <p className="mb-2.5 font-sans text-[10px] text-muted-foreground">
          {product.variant}
        </p>
        <div className="flex items-center justify-between">
          <span className="font-sans text-sm font-semibold text-foreground">
            {product.price}
          </span>
          <div className="flex gap-1">
            {product.dots.map((d: string) => (
              <div
                key={d}
                style={{ background: d }}
                className="h-[9px] w-[9px] rounded-full border border-black/10"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const FeaturedCombo = () => {
  return (
    <div className="bg-background">
      <section className="container mx-auto px-8 py-11">
      <div className="mb-7 flex items-end justify-between">
        <div>
          <SectionLabel text="আমাদের কালেকশন" />
          <h2 className="font-sans text-2xl font-semibold text-foreground">
            সেরা কম্বোগুলো
          </h2>
        </div>
        <button className="flex cursor-pointer items-center gap-1 bg-none border-none font-sans text-xs text-secondary">
          সব দেখুন →
        </button>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3.5">
        {products.map((p) => (
          <ProductCard key={p.name} product={p} />
        ))}
      </div>
    </section>
    </div>
  );
};

export default FeaturedCombo;

// ── Shared: Section Label ────────────────────
function SectionLabel({ text }: { text: string }) {
  return (
    <div className="mb-2.5 flex items-center gap-2.5">
      <div className="h-[1px] w-7 bg-secondary" />
      <span className="font-sans text-[10px] tracking-[0.3em] text-secondary uppercase">
        {text}
      </span>
    </div>
  );
}
