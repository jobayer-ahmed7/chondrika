"use client";

import Link from "next/link";
import { ArrowRight, MoveHorizontal } from "lucide-react";
import { IProduct } from "@/types/product";
import ProductCard from "@/components/products/ProductCard";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import Reveal from "@/components/motion/Reveal";
import { StaggerContainer, StaggerItem } from "@/components/motion/Stagger";
import { getCategoryLabel } from "@/lib/utils";

interface RelatedProductsSectionProps {
  products: IProduct[];
  category: string;
}

export default function RelatedProductsSection({
  products,
  category,
}: RelatedProductsSectionProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [userTouched, setUserTouched] = useState(false);
  const [isInView, setIsInView] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const isInteractingRef = useRef(false);

  const categoryLabel = getCategoryLabel(category);
  const viewAllUrl = `/products?category=${category}`;

  // Track touch interaction to hide the swipe cue
  useEffect(() => {
    if (!api) return;

    const handlePointerDown = () => {
      isInteractingRef.current = true;
      setUserTouched(true);
    };

    api.on("pointerDown", handlePointerDown);

    return () => {
      api.off("pointerDown", handlePointerDown);
    };
  }, [api]);

  // Viewport Intersection Observer for detecting when section enters view
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, []);

  // Viewport-triggered gentle auto-nudge on mobile
  useEffect(() => {
    if (!api || !isInView || products.length === 0) return;

    const initialTimeout = setTimeout(() => {
      if (!isInteractingRef.current && api && api.canScrollNext()) {
        api.scrollNext();
      }
    }, 500);

    return () => {
      clearTimeout(initialTimeout);
    };
  }, [api, isInView, products.length]);

  if (!products || products.length === 0) return null;

  return (
    <div
      ref={containerRef}
      onTouchStart={() => {
        isInteractingRef.current = true;
        setUserTouched(true);
      }}
      className="mt-20 border-t border-border/70 pt-12 space-y-6"
    >
      <Reveal>
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <AnimatePresence>
                {!userTouched && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.25 }}
                    className="inline-flex sm:hidden items-center gap-1 text-[9px] font-medium text-secondary bg-secondary/10 px-2 py-0.5 rounded-full border border-secondary/20 shadow-xs"
                  >
                    <MoveHorizontal className="h-2.5 w-2.5 animate-pulse text-secondary" />
                    <span>সোয়াইপ করুন</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            <h2 className="font-sans text-xl sm:text-2xl font-bold text-foreground">
              একই ক্যাটাগরির আরো কম্বো
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              {categoryLabel} কালেকশন থেকে আপনার পছন্দের অন্যান্য শাড়ি কম্বো
            </p>
          </div>

          <Link
            href={viewAllUrl}
            className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline shrink-0"
          >
            <span>সব দেখুন</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </Reveal>

      {/* Mobile view: Swipeable Carousel */}
      <div className="sm:hidden">
        <Carousel
          setApi={setApi}
          opts={{
            align: "start",
            dragFree: true,
            containScroll: "trimSnaps",
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-3">
            {products.map((relProduct) => (
              <CarouselItem
                key={relProduct._id}
                className="pl-3 basis-[74%] xs:basis-[58%] flex"
              >
                <div className="w-full">
                  <ProductCard product={relProduct} />
                </div>
              </CarouselItem>
            ))}

            {/* End Card: View All of this Category */}
            <CarouselItem className="pl-3 basis-[74%] xs:basis-[58%] flex">
              <Link
                href={viewAllUrl}
                prefetch={true}
                className="group relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border-2 border-dashed border-secondary/30 bg-linear-to-b from-card via-card/80 to-secondary/5 p-5 text-center transition-all duration-300 hover:border-secondary hover:shadow-xl hover:shadow-secondary/10 cursor-pointer"
              >
                <div className="absolute -top-12 -right-12 h-24 w-24 rounded-full bg-secondary/10 blur-2xl group-hover:bg-secondary/20 transition-all duration-500" />
                <div className="absolute -bottom-12 -left-12 h-24 w-24 rounded-full bg-primary/10 blur-2xl group-hover:bg-primary/20 transition-all duration-500" />

                <div className="relative z-10 my-auto py-4 flex flex-col items-center justify-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary/15 text-secondary shadow-inner transition-transform duration-300 group-hover:scale-110">
                    <ArrowRight className="h-5 w-5 text-secondary transition-transform duration-300 group-hover:translate-x-1" />
                  </div>

                  <h4 className="font-sans text-sm font-bold text-foreground mb-1">
                    সকল {categoryLabel} দেখুন
                  </h4>

                  <p className="font-sans text-[11px] text-muted-foreground leading-relaxed max-w-44">
                    এই ক্যাটাগরির সকল কালেকশন এক্সপ্লোর করুন
                  </p>
                </div>

                <div className="relative z-10 w-full pt-2 border-t border-border/50">
                  <div className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 px-3 font-sans text-[11px] font-semibold text-primary-foreground shadow-xs group-hover:bg-primary/90 transition-colors">
                    <span>সব কম্বো দেখুন</span>
                    <ArrowRight className="h-3.5 w-3.5 text-secondary" />
                  </div>
                </div>
              </Link>
            </CarouselItem>
          </CarouselContent>
        </Carousel>
      </div>

      {/* Large Device View: Grid (as it was originally) */}
      <div className="hidden sm:block">
        <StaggerContainer
          staggerTime={0.07}
          className="grid grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {products.map((relProduct) => (
            <StaggerItem key={relProduct._id}>
              <ProductCard product={relProduct} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </div>
  );
}
