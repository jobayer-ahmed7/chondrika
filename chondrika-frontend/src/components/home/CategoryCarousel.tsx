"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Layers, MoveHorizontal } from "lucide-react";
import { IProduct } from "@/types/product";
import ProductCard from "@/components/products/ProductCard";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

interface CategoryCarouselProps {
  title: string;
  categorySlug: string;
  viewAllText: string;
  viewAllCardTitle: string;
  subtitle?: string;
  products: IProduct[];
}

export default function CategoryCarousel({
  title,
  categorySlug,
  viewAllText,
  viewAllCardTitle,
  subtitle,
  products,
}: CategoryCarouselProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [userTouched, setUserTouched] = useState(false);
  const [isInView, setIsInView] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const isInteractingRef = useRef(false);

  // Take up to 8 products for this category
  const displayProducts = products.slice(0, 8);
  const viewAllUrl = `/products?category=${categorySlug}`;

  const onSelect = useCallback((carouselApi: CarouselApi) => {
    if (!carouselApi) return;
    setCanScrollPrev(carouselApi.canScrollPrev());
    setCanScrollNext(carouselApi.canScrollNext());
  }, []);

  // Update scroll navigation states
  useEffect(() => {
    if (!api) return;
    api.on("reInit", onSelect);
    api.on("select", onSelect);
    queueMicrotask(() => onSelect(api));

    const handlePointerDown = () => {
      isInteractingRef.current = true;
      setUserTouched(true);
    };

    api.on("pointerDown", handlePointerDown);

    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
      api.off("pointerDown", handlePointerDown);
    };
  }, [api, onSelect]);

  // Viewport Intersection Observer for detecting when section enters screen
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

  // Viewport-triggered Auto-Swipe & Auto-Play mechanism
  useEffect(() => {
    if (!api || !isInView || displayProducts.length === 0) return;

    // Initial nudge after 1.8 seconds when entering the viewport
    const initialTimeout = setTimeout(() => {
      if (!isInteractingRef.current && api) {
        if (api.canScrollNext()) {
          api.scrollNext();
        }
      }
    }, 500);

    // Periodic gentle auto-slide every 4.5 seconds while in viewport
    const interval = setInterval(() => {
      if (!isInteractingRef.current && api) {
        if (api.canScrollNext()) {
          api.scrollNext();
        } else {
          api.scrollTo(0);
        }
      }
    }, 2500);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, [api, isInView, displayProducts.length]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        isInteractingRef.current = true;
      }}
      onMouseLeave={() => {
        isInteractingRef.current = false;
      }}
      onTouchStart={() => {
        isInteractingRef.current = true;
        setUserTouched(true);
      }}
      className="space-y-4 sm:space-y-6"
    >
      {/* Category Header with Title, Swipe Cue & Navigation controls */}
      <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-3 sm:pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-secondary">
              <Sparkles className="h-3 w-3" />
              {subtitle || "কালেকশন"}
            </span>

            {/* Mobile swipe helper badge */}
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

          <h3 className="font-sans text-lg sm:text-2xl font-bold tracking-tight text-foreground">
            {title}
          </h3>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href={viewAllUrl}
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-secondary hover:text-foreground transition-colors group cursor-pointer"
          >
            <span>{viewAllText}</span>
            <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-1" />
          </Link>

          {/* Desktop Carousel Arrows */}
          <div className="hidden sm:flex items-center gap-1.5 ml-2">
            <button
              type="button"
              onClick={() => api?.scrollPrev()}
              disabled={!canScrollPrev}
              aria-label="Previous slide"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-background text-foreground transition-all hover:bg-muted disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => api?.scrollNext()}
              disabled={!canScrollNext}
              aria-label="Next slide"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-background text-foreground transition-all hover:bg-muted disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Swipeable Carousel / Product List */}
      {displayProducts.length > 0 ? (
        <Carousel
          setApi={setApi}
          opts={{
            align: "start",
            dragFree: true,
            containScroll: "trimSnaps",
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-3 sm:-ml-4">
            {displayProducts.map((product) => (
              <CarouselItem
                key={product._id}
                className="pl-3 sm:pl-4 basis-[72%] xs:basis-[56%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4 flex"
              >
                <div className="w-full">
                  <ProductCard product={product} />
                </div>
              </CarouselItem>
            ))}

            {/* 9th Card: View All Products of this Category */}
            <CarouselItem className="pl-3 sm:pl-4 basis-[72%] xs:basis-[56%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4 flex">
              <Link
                href={viewAllUrl}
                prefetch={true}
                className="group relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border-2 border-dashed border-secondary/30 bg-linear-to-b from-card via-card/80 to-secondary/5 p-5 sm:p-6 text-center transition-all duration-300 hover:border-secondary hover:shadow-xl hover:shadow-secondary/10 cursor-pointer"
              >
                {/* Decorative background glow */}
                <div className="absolute -top-12 -right-12 h-28 w-28 rounded-full bg-secondary/10 blur-2xl group-hover:bg-secondary/20 transition-all duration-500" />
                <div className="absolute -bottom-12 -left-12 h-28 w-28 rounded-full bg-primary/10 blur-2xl group-hover:bg-primary/20 transition-all duration-500" />

                {/* Top Badge */}
                <div className="relative z-10 flex justify-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/15 px-3 py-1 text-[10px] sm:text-xs font-semibold text-secondary">
                    <Layers className="h-3 w-3" />
                    আরও এক্সক্লুসিভ কালেকশন
                  </span>
                </div>

                {/* Center Content */}
                <div className="relative z-10 my-auto py-6 flex flex-col items-center justify-center">
                  <div className="mb-4 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-secondary/15 text-secondary shadow-inner transition-transform duration-500 group-hover:scale-110 group-hover:bg-secondary group-hover:text-secondary-foreground">
                    <ArrowRight className="h-6 w-6 sm:h-7 sm:w-7 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>

                  <h4 className="font-sans text-base sm:text-lg font-bold text-foreground transition-colors group-hover:text-primary mb-1.5">
                    {viewAllCardTitle}
                  </h4>

                  <p className="font-sans text-xs text-muted-foreground max-w-[200px] leading-relaxed">
                    আমাদের শপের সকল প্রিমিয়াম {title}-এর তালিকা দেখুন
                  </p>
                </div>

                {/* Bottom Action Button */}
                <div className="relative z-10 w-full pt-3 border-t border-border/50">
                  <motion.div
                    whileTap={{ scale: 0.95 }}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 px-4 font-sans text-xs font-semibold text-primary-foreground shadow-sm transition-colors group-hover:bg-primary/90"
                  >
                    <span>সব কম্বো দেখুন</span>
                    <ArrowRight className="h-3.5 w-3.5 text-secondary" />
                  </motion.div>
                </div>
              </Link>
            </CarouselItem>
          </CarouselContent>
        </Carousel>
      ) : (
        <div className="rounded-2xl border border-dashed border-border/80 p-8 sm:p-10 text-center text-muted-foreground text-xs sm:text-sm">
          <Sparkles className="h-7 w-7 text-secondary/60 mx-auto mb-2" />
          <p>বর্তমানে {title}-এর কোনো কম্বো উপলব্ধ নেই। শীঘ্রই নতুন কালেকশন যুক্ত হবে।</p>
        </div>
      )}
    </div>
  );
}
