"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { useCartStore } from "@/store/useCartStore";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { formatPriceBDT, getCategoryLabel, toBengaliNumber } from "@/lib/utils";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Package,
  Sparkles,
  ShieldCheck,
  Truck,
  HeartHandshake,
} from "lucide-react";
import { useSyncExternalStore } from "react";
import { WHATSAPP_Link } from "@/constants/links";
import { WhatsappIcon } from "@/assets/icons";
import { EASING_BEZIER } from "@/components/motion/variants";
import Reveal from "@/components/motion/Reveal";
import showAlert from "@/lib/sweetalert";


export default function CartPage() {
  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const {
    items,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCartStore();

  const handleClearCart = async () => {
    const confirmed = await showAlert.confirm(
      "কার্ট খালি করতে চান?",
      "আপনার কার্ট থেকে সমস্ত শাড়ি কম্বো মুছে ফেলা হবে।",
      "হ্যাঁ, খালি করুন",
      "না"
    );
    if (confirmed) {
      clearCart();
      showAlert.toast.info("কার্ট খালি করা হয়েছে");
    }
  };


  const totalItems = isHydrated
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;
  const subtotal = isHydrated
    ? items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
    : 0;

  // Format WhatsApp order message with entire cart breakdown
  const orderBreakdownText = items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.product.name} (${toBengaliNumber(
          item.quantity,
        )} টি) - ${formatPriceBDT(item.product.price * item.quantity)}`,
    )
    .join("\n");

  const orderMessage = encodeURIComponent(
    `হ্যালো! আমি চন্দ্রিকা থেকে নিচের শাড়ি কম্বোগুলো অর্ডার করতে চাই:\n\n${orderBreakdownText}\n\nসর্বমোট মূল্য: ${formatPriceBDT(
      subtotal,
    )}\n\nআমার নাম, ফোন নম্বর ও ডেলিভারি ঠিকানা দিয়ে অর্ডারটি কনফার্ম করতে চাই।`,
  );

  const whatsappCheckoutUrl = `${WHATSAPP_Link}?text=${orderMessage}`;

  if (!isHydrated) {
    return (
      <main className="min-h-[60vh] bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground text-sm">
          কার্ট লোড হচ্ছে...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background pb-20">
      {/* Breadcrumb navigation */}
      <div className="border-b border-border/60 bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <Breadcrumb>
            <BreadcrumbList className="text-xs">
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/">হোম</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/products">সকল কম্বো</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="font-medium">
                  শপিং কার্ট
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        {/* Page Title with Reveal */}
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="font-sans text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                আপনার শপিং কার্ট
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                {totalItems > 0
                  ? `মোট ${toBengaliNumber(totalItems)} টি পণ্য আপনার কার্টে রয়েছে`
                  : "আপনার কার্ট বর্তমানে খালি আছে"}
              </p>
            </div>

            {items.length > 0 && (
              <button
                type="button"
                onClick={handleClearCart}
                className="text-xs flex items-center gap-1 text-muted-foreground hover:text-destructive transition underline self-start sm:self-auto cursor-pointer active:scale-95"
              >
                <Trash2 size={10}/>সব পণ্য মুছে ফেলুন
              </button>
            )}

          </div>
        </Reveal>

        {items.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Items List with AnimatePresence */}
            <div className="lg:col-span-8 space-y-4">
              <AnimatePresence initial={false}>
                {items.map((item) => {
                  const imageSrc =
                    item.product.mainImage ||
                    (item.product.images && item.product.images[0]);

                  return (
                    <motion.div
                      key={item.product._id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0, scale: 0.95, overflow: "hidden" }}
                      transition={{ duration: 0.3, ease: EASING_BEZIER }}
                      className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs transition hover:border-border"
                    >
                      {/* Image */}
                      <Link
                        href={`/products/${item.product._id}`}
                        className="relative h-28 w-28 sm:h-32 sm:w-32 shrink-0 overflow-hidden rounded-xl bg-muted/40 border border-border/60 mx-auto sm:mx-0"
                      >
                        {imageSrc ? (
                          <Image
                            src={imageSrc}
                            alt={item.product.name}
                            fill
                            sizes="128px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                            <Package className="h-8 w-8" />
                          </div>
                        )}
                      </Link>

                      {/* Details */}
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="text-[10px] text-secondary font-semibold uppercase tracking-wider">
                                {getCategoryLabel(item.product.category)}
                              </span>
                              <Link
                                href={`/products/${item.product._id}`}
                                className="font-sans text-base sm:text-lg font-bold text-foreground block hover:text-primary transition-colors"
                              >
                                {item.product.name}
                              </Link>
                            </div>

                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              type="button"
                              onClick={() => {
                                removeItem(item.product._id);
                                showAlert.toast.info(`"${item.product.name}" কার্ট থেকে সরানো হয়েছে`);
                              }}
                              className="text-muted-foreground hover:text-destructive p-1.5 transition-colors cursor-pointer"
                              title="মুছে ফেলুন"
                            >
                              <Trash2 className="h-4 w-4" />
                            </motion.button>
                          </div>

                          {item.product.colorName && (
                            <p className="text-xs text-muted-foreground mt-1">
                              রং: {item.product.colorName}
                            </p>
                          )}

                          {/* Included items summary */}
                          {item.product.comboIncludes &&
                            item.product.comboIncludes.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {item.product.comboIncludes
                                  .slice(0, 3)
                                  .map((inc, i) => (
                                    <span
                                      key={i}
                                      className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                                    >
                                      {inc}
                                    </span>
                                  ))}
                                {item.product.comboIncludes.length > 3 && (
                                  <span className="rounded-md bg-secondary/15 px-1.5 py-0.5 text-[10px] font-medium text-foreground">
                                    +{item.product.comboIncludes.length - 3}
                                  </span>
                                )}
                              </div>
                            )}
                        </div>

                        {/* Bottom row: Unit price, Stepper, Total item price */}
                        <div className="flex items-center justify-between pt-3 mt-3 border-t border-border/60">
                          {(() => {
                            const hasDiscount = Boolean(
                              item.product.discountPrice &&
                                item.product.discountPrice > 0 &&
                                item.product.discountPrice < item.product.price
                            );
                            const effectivePrice = hasDiscount
                              ? item.product.discountPrice!
                              : item.product.price;
                            return (
                              <>
                                <div className="text-xs text-muted-foreground flex items-baseline gap-1.5">
                                  <span>একক মূল্য:</span>
                                  <strong className="text-foreground font-sans">
                                    {formatPriceBDT(effectivePrice)}
                                  </strong>
                                  {hasDiscount && (
                                    <span className="line-through text-[11px] text-muted-foreground font-sans">
                                      {formatPriceBDT(item.product.price)}
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-4">
                                  {/* Stepper */}
                                  <div className="flex items-center rounded-lg border border-border/80 bg-background">
                                    <motion.button
                                      whileTap={{ scale: 0.85 }}
                                      type="button"
                                      onClick={() =>
                                        updateQuantity(
                                          item.product._id,
                                          item.quantity - 1,
                                        )
                                      }
                                      className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                                      aria-label="কমান"
                                    >
                                      <Minus className="h-3.5 w-3.5" />
                                    </motion.button>
                                    <span className="w-8 text-center font-sans text-xs font-bold text-foreground select-none">
                                      {toBengaliNumber(item.quantity)}
                                    </span>
                                    <motion.button
                                      whileTap={{ scale: 0.85 }}
                                      type="button"
                                      onClick={() =>
                                        updateQuantity(
                                          item.product._id,
                                          item.quantity + 1,
                                        )
                                      }
                                      className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                                      aria-label="বাড়ান"
                                    >
                                      <Plus className="h-3.5 w-3.5" />
                                    </motion.button>
                                  </div>

                                  <span className="font-sans text-sm sm:text-base font-bold text-foreground">
                                    {formatPriceBDT(effectivePrice * item.quantity)}
                                  </span>
                                </div>
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Right Column: Order Summary Box with Reveal */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
              <Reveal distance={15}>
                <div className="rounded-3xl border border-secondary/30 bg-card p-6 shadow-md space-y-4">
                  <h3 className="font-sans text-lg font-bold text-foreground border-b border-border/70 pb-3">
                    অর্ডার সামারি (Order Summary)
                  </h3>

                  <div className="space-y-2.5 text-xs sm:text-sm">
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span>মোট পণ্যের সংখ্যা:</span>
                      <strong className="text-foreground">
                        {toBengaliNumber(totalItems)} টি
                      </strong>
                    </div>

                    <div className="flex items-center justify-between text-muted-foreground">
                      <span>সাবটোটাল (Subtotal):</span>
                      <strong className="text-foreground">
                        {formatPriceBDT(subtotal)}
                      </strong>
                    </div>

                    <div className="flex items-center justify-between text-muted-foreground">
                      <span>ডেলিভারি চার্জ:</span>
                      <span className="text-emerald-600 font-medium">
                       ঢাকা ও সিরাজগঞ্জ এর মধ্যে ৮০ টাকা, বাইরে ১৩৫ টাকা
                      </span>
                    </div>

                    <div className="pt-3 border-t border-border/80 flex items-center justify-between text-base font-bold">
                      <span className="text-foreground">
                        সর্বমোট (Grand Total):
                      </span>
                      <span className="font-sans text-xl font-extrabold text-foreground">
                        {formatPriceBDT(subtotal)}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-secondary/10 border border-secondary/20 text-[11px] text-muted-foreground flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-secondary shrink-0" />
                    <span>
                      হোম ডেলিভারির সময় শাড়ি ও জুয়েলারি সামগ্রী যাচাই করে মূল্য
                      পরিশোধ করুন।
                    </span>
                  </div>

                  {/* Direct Checkout Button */}
                  <Link
                    href="/checkout"
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-sm font-bold text-primary-foreground shadow-md transition hover:bg-primary/95 hover:shadow-lg active:scale-98"
                  >
                    <ShoppingBag className="h-4 w-4 text-secondary" />
                    <span>অর্ডার সম্পন্ন করতে এগিয়ে যান</span>
                    <ArrowRight className="h-4 w-4 text-secondary" />
                  </Link>

                  {/* WhatsApp Checkout */}
                  <a
                    href={whatsappCheckoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-600/30 bg-emerald-600/10 py-3 text-xs sm:text-sm font-semibold text-emerald-700 transition hover:bg-emerald-600/20 active:scale-98"
                  >
                    <WhatsappIcon size={20}/>
                    <span>অথবা হোয়াটসঅ্যাপে অর্ডার করুন</span>
                  </a>
                </div>
              </Reveal>

              {/* Assurances with Reveal */}
              <Reveal delay={0.1} distance={10}>
                <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-muted-foreground p-3 rounded-2xl border border-border/60 bg-muted/20">
                  <div className="flex flex-col items-center">
                    <Truck className="h-4 w-4 text-secondary mb-1" />
                    <span>হোম ডেলিভারি</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <ShieldCheck className="h-4 w-4 text-secondary mb-1" />
                    <span>১০০% কোয়ালিটি</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <HeartHandshake className="h-4 w-4 text-secondary mb-1" />
                    <span>সহজ এক্সচেঞ্জ</span>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        ) : (
          /* Empty Cart View */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border/80 bg-card/60 p-12 sm:p-16 text-center max-w-xl mx-auto"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary/10 text-secondary mb-4">
              <ShoppingBag className="h-10 w-10" />
            </div>
            <h2 className="font-sans text-xl font-bold text-foreground mb-2">
              আপনার কার্ট বর্তমানে খালি আছে
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mb-8 max-w-sm">
              আমাদের ঐতিহ্যবাহী কাতান সিল্ক ও হাফ সিল্ক শাড়ি কালেকশন থেকে আপনার
              পছন্দের কম্বোটি বেছে নিন।
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md transition hover:bg-primary/90 active:scale-97"
            >
              <span>সকল কম্বো কালেকশন দেখুন</span>
              <ArrowRight className="h-4 w-4 text-secondary" />
            </Link>
          </motion.div>
        )}
      </div>
    </main>
  );
}
