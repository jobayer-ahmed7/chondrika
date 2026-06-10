import React from 'react'

function HeroCard({ height, label, price, fill, bg, borderColor }: { height: number, label: string, price: string, fill: string, bg: string, borderColor: string }) {
  return (
    <div
      style={{ height, background: bg, border: `0.5px solid ${borderColor}` }}
      className="relative flex w-[100px] flex-col items-center justify-end overflow-hidden rounded-t-lg p-3"
    >
      {/* Decorative saree shape */}
      <svg
        className="absolute top-0 left-0 h-full w-full opacity-35"
        viewBox="0 0 100 200"
        fill="none"
        aria-hidden="true"
      >
        <ellipse cx="50" cy="100" rx="32" ry="80" fill={fill} />
        <path
          d="M20 30 Q50 10 80 30 Q90 100 80 170 Q50 190 20 170 Q10 100 20 30Z"
          stroke={fill}
          strokeWidth="0.5"
          fill="none"
          opacity="0.6"
        />
      </svg>
      <span className="relative z-10 text-[9px] font-sans tracking-widest text-secondary uppercase">
        {label}
      </span>
      <span className="relative z-10 font-sans text-[13px] font-semibold text-primary-foreground">
        {price}
      </span>
    </div>
  );
}

const includesItems = [
  { icon: "💎", label: "শাড়ি" },
  { icon: "📿", label: "গহনা" },
  { icon: "⭕", label: "চুড়ি" },
  { icon: "🌸", label: "বিন্দি" },
  { icon: "🌿", label: "মেহেদি" },
  { icon: "🚚", label: "সারাদেশে ডেলিভারি" },
];

function IncludesStrip() {
  return (
    <div className="flex items-center justify-between border-t border-secondary/20 bg-primary px-8 py-4.5 container mx-auto">
      <span className="font-sans text-[10px] tracking-[0.2em] text-primary-foreground/40 uppercase">
        প্রতিটি কম্বোতে
      </span>
      <div className="flex gap-7">
        {includesItems.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <span className="text-base" aria-hidden="true">
              {item.icon}
            </span>
            <span className="font-sans text-[11px] text-primary-foreground/75">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const HeroSection = () => {
  return (
    <div className="bg-primary">
      <section className="flex min-h-[280px] items-end justify-between overflow-hidden container mx-auto px-8 pt-13 pb-0">
        {/* Text */}
        <div className="flex-1 pb-12">
          <p className="mb-3.5 font-sans text-[11px] tracking-[0.3em] text-secondary uppercase">
            নতুন কালেকশন ২০২৫
          </p>
          <h1 className="mb-4 font-serif text-[38px] font-semibold leading-tight text-primary-foreground">
            প্রতিটি রঙে
            <br />
            <span className="text-secondary">তোমার গল্প</span>
          </h1>
          <p className="mb-7 max-w-[320px] font-sans text-[13px] leading-relaxed text-primary-foreground/60">
            সাড়ে চোদ্দটি রঙে সাজানো শাড়ি কম্বো — শাড়ি, গহনা, চুড়ি, বিন্দি ও
            মেহেদি একসাথে।
          </p>
          <div className="flex gap-3">
            <button className="cursor-pointer rounded bg-secondary px-6 py-2.5 font-sans text-[13px] font-semibold text-primary transition-opacity hover:opacity-90">
              কম্বো দেখুন
            </button>
            <button className="cursor-pointer rounded border border-primary-foreground/25 bg-transparent px-6 py-2.5 font-sans text-[13px] text-primary-foreground/60 transition-colors hover:bg-primary-foreground/5">
              আরও জানুন
            </button>
          </div>
        </div>

        {/* Product preview cards */}
        <div className="flex shrink-0 items-end gap-3">
          <HeroCard
            height={195}
            label="Katan Silk"
            price="৳১,৩৫০"
            fill="#C9A55A"
            bg="#3D1A7A"
            borderColor="rgba(201,165,90,0.3)"
          />
          <HeroCard
            height={150}
            label="Half Silk"
            price="৳১,৪৫০"
            fill="#9B7CC9"
            bg="#4A2290"
            borderColor="rgba(155,124,201,0.3)"
          />
        </div>
      </section>
      <IncludesStrip />
    </div>
  );
};

export default HeroSection;
