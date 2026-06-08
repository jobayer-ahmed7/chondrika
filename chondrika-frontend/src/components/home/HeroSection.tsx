import { FB_PAGE_Link } from "@/constants/links"

const HeroSection = () => {
  return (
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
              href={FB_PAGE_Link}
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
  )
}

export default HeroSection