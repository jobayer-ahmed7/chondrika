import Link from "next/link";
import { fetchAllProducts } from "@/services/product.service";
import { ArrowRight, Sparkles } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import CategoryCarousel from "./CategoryCarousel";

export default async function FeaturedCombo() {
  const allProducts = await fetchAllProducts();

  // Filter products by category (katan-silk and half-silk)
  const katanProducts = allProducts.filter(
    (product) => product.category === "katan-silk"
  );
  const halfSilkProducts = allProducts.filter(
    (product) => product.category === "half-silk"
  );

  return (
    <section className="bg-background py-12 sm:py-16 border-b border-border/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Section Header */}
        <Reveal>
          <div className="mb-8 sm:mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="h-px w-6 bg-secondary" />
                <span className="font-sans text-[10px] sm:text-xs tracking-[0.25em] text-secondary uppercase font-semibold">
                  আমাদের কালেকশন
                </span>
              </div>
            
            </div>
          </div>
        </Reveal>

        {/* Category 1: Katan Silk Combo Carousel */}
        <Reveal delay={0.05}>
          <div className="mb-12 sm:mb-16">
            <CategoryCarousel
              title="কাতান কম্বো"
              categorySlug="katan-silk"
              viewAllText="সব দেখুন"
              viewAllCardTitle="সকল কাতান কম্বো দেখুন"
              products={katanProducts}
            />
          </div>
        </Reveal>

        {/* Category 2: Half Silk Combo Carousel */}
        <Reveal delay={0.1}>
          <div>
            <CategoryCarousel
              title="হাফ সিল্ক কম্বো"
              categorySlug="half-silk"
              viewAllText="সব দেখুন"
              viewAllCardTitle="সকল হাফ সিল্ক কম্বো দেখুন"
              products={halfSilkProducts}
            />
          </div>
        </Reveal>

        {/* View All Button on Mobile */}
        <Reveal delay={0.15} className="mt-10 flex justify-center sm:hidden">
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-xl border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted transition active:scale-98 shadow-xs"
          >
            <Sparkles className="h-3.5 w-3.5 text-secondary" />
            <span>সকল শাড়ি কম্বো কালেকশন দেখুন</span>
            <ArrowRight className="h-3.5 w-3.5 text-secondary" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

