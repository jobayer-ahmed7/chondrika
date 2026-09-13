"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { IProduct } from "@/types/product";
import { formatPriceBDT, getCategoryLabel } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Eye, Package, ShoppingCart, Sparkles, Zap } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { trackAddToCart, trackInitiateCheckout } from "@/lib/pixel";
import showAlert from "@/lib/sweetalert";

interface ProductCardProps {
  product: IProduct;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const displayImage =
    !imageError && (product.mainImage || (product.images && product.images[0]))
      ? product.mainImage || product.images[0]
      : null;

  const hasDiscount = Boolean(
    product.discountPrice &&
      product.discountPrice > 0 &&
      product.discountPrice < product.price
  );
  const effectivePrice = hasDiscount ? product.discountPrice! : product.price;
  const discountAmount = hasDiscount ? product.price - product.discountPrice! : 0;

  const productDetailUrl = `/products/${product._id}`;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1);
    trackAddToCart(product, 1);
    showAlert.toast.success(`"${product.name}" কার্টে যোগ করা হয়েছে!`);
  };


  const handleDirectOrder = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.isAvailable || product.stock <= 0) return;
    try {
      sessionStorage.setItem(
        "chondrika_direct_item",
        JSON.stringify({ product, quantity: 1 })
      );
    } catch (err) {
      console.warn("Could not set direct checkout item in session", err);
    }
    trackInitiateCheckout([{ product, quantity: 1 }], effectivePrice);
    router.push(`/checkout?productId=${product._id}&quantity=1`);
  };

  return (
    <motion.div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.2 }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card transition-shadow duration-300 hover:shadow-xl hover:shadow-primary/10 h-full"
    >
      {/* Top Image Section */}
      <Link
        href={productDetailUrl}
        prefetch={true}
        className="relative aspect-4/5 w-full overflow-hidden bg-muted/40 block"
      >
        {displayImage ? (
          <Image
            src={displayImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover transition-transform duration-700 ease-out ${
              isHovered ? "scale-108" : "scale-100"
            }`}
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-linear-to-br from-primary/5 to-secondary/10 p-4 text-center">
            <Package className="h-8 w-8 sm:h-12 sm:w-12 text-secondary/60 mb-1 sm:mb-2" />
            <span className="font-serif text-xs sm:text-sm text-foreground/70 line-clamp-1">
              {product.name}
            </span>
          </div>
        )}

        {/* Floating Category & Color Badges */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-wrap gap-1 z-10">
          <Badge
            variant="secondary"
            className="bg-primary/90 text-primary-foreground backdrop-blur-md px-1.5 py-0.2 sm:px-2.5 sm:py-0.5 text-[9px] sm:text-[11px] font-medium tracking-wide shadow-sm"
          >
            {getCategoryLabel(product.category)}
          </Badge>
          {hasDiscount && (
            <Badge
              variant="destructive"
              className="bg-amber-600 text-white border-0 px-1.5 py-0.2 sm:px-2 sm:py-0.5 text-[9px] sm:text-[10px] font-bold shadow-xs"
            >
              ৳{discountAmount} ছাড়
            </Badge>
          )}
          {product.colorName && (
            <Badge
              variant="outline"
              className="hidden sm:inline-flex bg-card/90 text-foreground border-border/80 backdrop-blur-md px-2 py-0.5 text-[11px]"
            >
              {product.colorName}
            </Badge>
          )}
        </div>

        {/* Stock Badge */}
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 z-10">
          {product.isAvailable && product.stock > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/90 px-1.5 py-0.2 sm:px-2 sm:py-0.5 text-[8px] sm:text-[10px] font-medium text-white shadow-xs backdrop-blur-xs">
              <span className="h-1.2 w-1.2 rounded-full bg-white animate-pulse" />
              স্টকে আছে
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-destructive/90 px-1.5 py-0.2 sm:px-2 sm:py-0.5 text-[8px] sm:text-[10px] font-medium text-white shadow-xs">
              স্টক শেষ
            </span>
          )}
        </div>

        {/* Floating Overlay on Hover (Desktop) */}
        <div
          className={`absolute inset-x-3 bottom-3 z-10 flex gap-2 transition-all duration-300 lg:translate-y-3 lg:opacity-0 lg:pointer-events-none ${
            isHovered
              ? "lg:translate-y-0 lg:opacity-100 lg:pointer-events-auto"
              : ""
          }`}
        >
          <div className="w-full rounded-xl bg-card/95 py-2 text-center text-foreground border border-border/80 shadow-md backdrop-blur-md font-sans text-xs font-medium flex items-center justify-center gap-1.5">
            <Eye className="h-3.5 w-3.5 text-secondary" />
            বিস্তারিত দেখুন
          </div>
        </div>
      </Link>

      {/* Content Section */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-4">
        {/* Combo includes preview pills (visible on small/medium+ screens) */}
        {product.comboIncludes && product.comboIncludes.length > 0 && (
          <div className="mb-1.5 sm:mb-2.5 hidden sm:flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-medium text-secondary uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="h-2.5 w-2.5" /> কম্বো আইটেম:
            </span>
            <div className="flex flex-wrap gap-1">
              {product.comboIncludes.slice(0, 2).map((item, idx) => (
                <span
                  key={idx}
                  className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                >
                  {item}
                </span>
              ))}
              {product.comboIncludes.length > 2 && (
                <Link href={productDetailUrl} prefetch={true}>
                  <span className="rounded-md bg-secondary/15 px-1.5 py-0.5 text-[10px] font-medium text-foreground">
                    +{product.comboIncludes.length - 2}
                  </span>
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Product Title */}
        <Link
          href={productDetailUrl}
          prefetch={true}
          className="mb-1 font-sans text-xs sm:text-base font-semibold text-foreground line-clamp-1 hover:text-primary transition-colors"
          title={product.name}
        >
          {product.name}
        </Link>

        {/* Description Snippet */}
        {product.description && (
          <p className="mb-2 sm:mb-3 font-sans text-[11px] sm:text-xs text-muted-foreground line-clamp-1 sm:line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        )}

        {/* Price & Actions Footer */}
        <div className="mt-auto pt-2 sm:pt-3 border-t border-border/50 flex flex-col xs:flex-row items-start xs:items-center justify-between gap-1.5 sm:gap-2">
          <div>
            <span className="text-[9px] sm:text-[10px] text-muted-foreground block">
              {hasDiscount ? "অফার মূল্য" : "মূল্য"}
            </span>
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="font-sans text-xs sm:text-lg font-bold text-foreground">
                {formatPriceBDT(effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="text-[10px] sm:text-xs text-muted-foreground line-through font-sans">
                  {formatPriceBDT(product.price)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 w-full xs:w-auto">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={handleAddToCart}
              className="flex-1 xs:flex-none inline-flex items-center justify-center gap-1 h-6.5 sm:h-8 px-2 sm:px-2.5 rounded-lg border border-border/80 bg-background text-foreground hover:bg-muted font-sans text-[10px] sm:text-xs font-medium transition-colors cursor-pointer"
              title="কার্টে যোগ করুন"
            >
              <ShoppingCart className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-secondary" />
              <span>কার্ট</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={handleDirectOrder}
              disabled={!product.isAvailable || product.stock <= 0}
              className="flex-1 xs:flex-none inline-flex items-center justify-center gap-1 sm:gap-1.5 h-6.5 sm:h-8 px-2.5 sm:px-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 font-sans text-[10px] sm:text-xs font-semibold transition-colors shadow-xs cursor-pointer"
              title="সরাসরি চেকআউটে অর্ডার করুন"
            >
              <Zap className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-secondary" />
              <span>অর্ডার</span>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
