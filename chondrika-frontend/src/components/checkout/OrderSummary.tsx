"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import Reveal from "@/components/motion/Reveal";
import {
  ShieldCheck,
  Truck,
  TicketPercent,
  Tag,
  Loader2,
  X,
} from "lucide-react";
import {
  formatPriceBDT,
  getCategoryLabel,
  toBengaliNumber,
} from "@/lib/utils";
import { IProduct } from "@/types/product";

export interface CheckoutItem {
  product: IProduct;
  quantity: number;
}

export interface OrderSummaryProps {
  activeItems: CheckoutItem[];
  isDirectCheckout: boolean;
  totalItems: number;
  couponInput: string;
  setCouponInput: (value: string) => void;
  appliedCoupon: {
    code: string;
    discountAmount: number;
    discountType?: string;
  } | null;
  isValidatingCoupon: boolean;
  handleApplyCoupon: (e?: React.FormEvent) => void;
  handleRemoveCoupon: () => void;
  subtotal: number;
  discountAmount: number;
  deliveryCharge: number;
  grandTotal: number;
  isLowDeliveryDistrict: boolean;
  selectedDistrictObj?: { id: string; name?: string; isDhaka?: boolean };
  getEffectivePrice: (product: IProduct) => number;
}

export default function OrderSummary({
  activeItems,
  isDirectCheckout,
  totalItems,
  couponInput,
  setCouponInput,
  appliedCoupon,
  isValidatingCoupon,
  handleApplyCoupon,
  handleRemoveCoupon,
  subtotal,
  discountAmount,
  deliveryCharge,
  grandTotal,
  isLowDeliveryDistrict,
  selectedDistrictObj,
  getEffectivePrice,
}: OrderSummaryProps) {
  return (
    <Reveal distance={15} delay={0.1}>
      <div className="space-y-5">
        {/* Order Items Box */}
        <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border/70 pb-3">
            <h3 className="font-sans text-base font-bold text-foreground">
              {isDirectCheckout
                ? "নির্বাচিত পণ্য"
                : `অর্ডারের পণ্যাদি (${toBengaliNumber(totalItems)} টি)`}
            </h3>
            {!isDirectCheckout && (
              <Link
                href="/cart"
                className="text-xs text-secondary hover:underline"
              >
                কার্ট এডিট করুন
              </Link>
            )}
          </div>

          {/* Items List */}
          <div className="max-h-72 overflow-y-auto space-y-3 pr-1">
            {activeItems.map((item) => {
              const rawImageSrc =
                item.product.mainImage ||
                (item.product.images && item.product.images[0]);

              const isPlaceholderDomain = Boolean(
                rawImageSrc &&
                  (rawImageSrc.includes("example.com") ||
                    rawImageSrc.includes("via.placeholder.com"))
              );
              const imageSrc = !isPlaceholderDomain ? rawImageSrc : null;

              return (
                <div
                  key={item.product._id}
                  className="flex gap-3 items-center rounded-xl bg-muted/20 p-2.5 border border-border/50"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted border border-border/60">
                    {imageSrc ? (
                      <Image
                        src={imageSrc}
                        alt={item.product.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-serif bg-primary/5 text-primary/70">
                        শাড়ি
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-semibold text-foreground truncate">
                      {item.product.name}
                    </h4>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                      <span>{getCategoryLabel(item.product.category)}</span>
                      <span>•</span>
                      <span>পরিমাণ: {toBengaliNumber(item.quantity)} টি</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-bold text-foreground">
                      {formatPriceBDT(getEffectivePrice(item.product) * item.quantity)}
                    </div>
                    {item.product.discountPrice &&
                      item.product.discountPrice > 0 &&
                      item.product.discountPrice < item.product.price && (
                        <div className="text-[10px] text-muted-foreground line-through">
                          {formatPriceBDT(item.product.price * item.quantity)}
                        </div>
                      )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Coupon Redemption Section */}
          <div className="border-t border-border/80 pt-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <TicketPercent className="h-4 w-4 text-secondary" />
                <span>কুপন কোড (Promo Code)</span>
              </span>
              {appliedCoupon && (
                <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  কুপন সক্রিয়
                </span>
              )}
            </div>

            {!appliedCoupon ? (
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="কুপন কোড লিখুন..."
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleApplyCoupon();
                      }
                    }}
                    className="w-full rounded-xl border border-border/80 bg-background pl-8 pr-3 py-2 text-xs uppercase tracking-wider text-foreground placeholder:normal-case placeholder:tracking-normal focus:border-primary focus:outline-hidden focus:ring-2 focus:ring-primary/20 font-mono"
                  />
                </div>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => handleApplyCoupon()}
                  disabled={isValidatingCoupon || !couponInput.trim()}
                  className="shrink-0 rounded-xl bg-secondary/15 px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-secondary/25 transition disabled:opacity-50 cursor-pointer flex items-center gap-1"
                >
                  {isValidatingCoupon ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <span>প্রয়োগ করুন</span>
                  )}
                </motion.button>
              </div>
            ) : (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-emerald-700 bg-emerald-500/20 px-2 py-0.5 rounded-md">
                    {appliedCoupon.code}
                  </span>
                  <span className="text-xs text-emerald-700 font-medium">
                    (-{formatPriceBDT(discountAmount)})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  className="text-muted-foreground hover:text-destructive p-1 rounded-md transition cursor-pointer"
                  title="কুপন মুছে ফেলুন"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Financial Calculation */}
          <div className="space-y-2 border-t border-border/80 pt-3 text-xs sm:text-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>সাবটোটাল (Subtotal):</span>
              <span className="font-semibold text-foreground">
                {formatPriceBDT(subtotal)}
              </span>
            </div>

            {discountAmount > 0 && (
              <div className="flex items-center justify-between text-emerald-600 font-medium">
                <span className="flex items-center gap-1">
                  <Tag className="h-3.5 w-3.5" />
                  <span>কুপন ছাড় (Coupon Discount):</span>
                </span>
                <span>-{formatPriceBDT(discountAmount)}</span>
              </div>
            )}

            <div className="flex items-center justify-between text-muted-foreground">
              <span>
                ডেলিভারি চার্জ (
                {isLowDeliveryDistrict
                  ? selectedDistrictObj?.id === "sirajganj"
                    ? "সিরাজগঞ্জ"
                    : "ঢাকা"
                  : "অন্যান্য জেলা"}
                ):
              </span>
              <span className="font-semibold text-foreground">
                {formatPriceBDT(deliveryCharge)}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-border/80 pt-3 text-base font-bold">
              <span className="text-foreground">সর্বমোট পরিশোধযোগ্য:</span>
              <span className="font-sans text-xl font-extrabold text-foreground">
                {formatPriceBDT(grandTotal)}
              </span>
            </div>
          </div>
        </div>

        {/* Trust Assurances */}
        <div className="hidden lg:grid grid-cols-2 gap-3 mt-4">
          <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-muted/20 p-3.5">
            <Truck className="h-5 w-5 text-secondary shrink-0" />
            <div className="text-left">
              <p className="text-xs font-semibold text-foreground">
                দ্রুত ডেলিভারি
              </p>
              <p className="text-[10px] text-muted-foreground">
                সারাদেশে হোম ডেলিভারি
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-muted/20 p-3.5">
            <ShieldCheck className="h-5 w-5 text-secondary shrink-0" />
            <div className="text-left">
              <p className="text-xs font-semibold text-foreground">
                ১০০% অরিজিনাল
              </p>
              <p className="text-[10px] text-muted-foreground">
                যাচাই করে মূল্য পরিশোধ
              </p>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
