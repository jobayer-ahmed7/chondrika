import React from 'react'

const WhyChondrika = () => {
  return (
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
  )
}

export default WhyChondrika