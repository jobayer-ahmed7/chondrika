import Link from "next/link";
import { fetchAllProducts } from "@/services/product.service";
import ProductCard from "@/components/products/ProductCard";
import { ArrowRight, Sparkles } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import { StaggerContainer, StaggerItem } from "@/components/motion/Stagger";

export default async function FeaturedCombo() {
  const allProducts = await fetchAllProducts();
  // Display top 8 featured combos on the home page
  const featuredProducts = allProducts.slice(0, 8);

  return (
    <section className="bg-background py-12 sm:py-16 border-b border-border/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Reveal */}
        <Reveal>
          <div className="mb-6 sm:mb-8 flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="h-px w-6 bg-secondary" />
                <span className="font-sans text-[10px] sm:text-xs tracking-[0.25em] text-secondary uppercase font-semibold">
                  আমাদের কালেকশন
                </span>
              </div>
              <h2 className="font-sans text-xl sm:text-3xl font-bold tracking-tight text-foreground">
                সেরা কম্বোগুলো
              </h2>
            </div>

            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-secondary hover:text-foreground transition-colors group cursor-pointer"
            >
              <span>সব দেখুন</span>
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        {/* Products Grid: 2 per row in mobile (grid-cols-2) with Stagger */}
        {featuredProducts.length > 0 ? (
          <StaggerContainer
            staggerTime={0.06}
            className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5"
          >
            {featuredProducts.map((product) => (
              <StaggerItem key={product._id}>
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <Reveal>
            <div className="rounded-2xl border border-dashed border-border/80 p-10 text-center text-muted-foreground text-xs sm:text-sm">
              <Sparkles className="h-8 w-8 text-secondary/60 mx-auto mb-2" />
              <p>বর্তমানে কোনো কম্বো উপলব্ধ নেই। শীঘ্রই নতুন কালেকশন যুক্ত হবে।</p>
            </div>
          </Reveal>
        )}

        {/* View All Button on Mobile with Reveal */}
        <Reveal delay={0.1} className="mt-8 flex justify-center sm:hidden">
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted transition active:scale-98"
          >
            <span>সকল শাড়ি কম্বো কালেকশন দেখুন</span>
            <ArrowRight className="h-3.5 w-3.5 text-secondary" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
