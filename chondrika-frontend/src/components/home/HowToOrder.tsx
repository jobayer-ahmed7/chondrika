import React from 'react'

const steps = [
  {
    num: "১",
    title: "কম্বো বেছে নিন",
    desc: "Katan Silk বা Half Silk — পছন্দের রং সিলেক্ট করুন",
  },
  {
    num: "২",
    title: "মেসেজ করুন",
    desc: "Facebook Messenger-এ @ChondrikaOfficial-এ মেসেজ দিন",
  },
  {
    num: "৩",
    title: "ঠিকানা দিন",
    desc: "নাম, ফোন নম্বর ও ডেলিভারি ঠিকানা জানান",
  },
  {
    num: "৪",
    title: "ডেলিভারি পান",
    desc: "Steadfast Courier-এ সারাদেশে পৌঁছে যাবে, Cash on Delivery",
  },
];

const HowToOrder = () => {
  return (
 <div className="bg-background">
       <section className=" px-8 py-11 container mx-auto">
      <SectionLabel text="অর্ডার প্রক্রিয়া" />
      <h2 className="mb-6 font-sans text-2xl font-semibold text-foreground">
        কীভাবে অর্ডার করবেন
      </h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3.5">
        {steps.map((s) => (
          <div
            key={s.num}
            className="rounded-xl border border-border bg-card px-4 py-4.5"
          >
            <div className="mb-3 flex h-7.5 w-7.5 items-center justify-center rounded-full bg-primary/10 font-sans text-[13px] font-semibold text-primary">
              {s.num}
            </div>
            <p className="mb-1.5 font-sans text-[13px] font-semibold text-foreground">
              {s.title}
            </p>
            <p className="font-sans text-[11px] leading-relaxed text-muted-foreground">
              {s.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
 </div>
  );
}

export default HowToOrder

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
