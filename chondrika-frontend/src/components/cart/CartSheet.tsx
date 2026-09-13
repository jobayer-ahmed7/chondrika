"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { useCartStore } from "@/store/useCartStore";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  formatPriceBDT,
  getCategoryLabel,
  toBengaliNumber,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Package,
  Sparkles,
} from "lucide-react";
import { WHATSAPP_Link } from "@/constants/links";
import { WhatsappIcon } from "@/assets/icons";
import { EASING_BEZIER } from "@/components/motion/variants";
import showAlert from "@/lib/sweetalert";


export default function CartSheet() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCartStore();

  const handleClearCart = async () => {
    closeCart();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));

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


  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  // Format WhatsApp order message with entire cart breakdown
  const orderBreakdownText = items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.product.name} (${toBengaliNumber(
          item.quantity
        )} টি) - ${formatPriceBDT(item.product.price * item.quantity)}`
    )
    .join("\n");

  const orderMessage = encodeURIComponent(
    `হ্যালো! আমি চন্দ্রিকা থেকে নিচের শাড়ি কম্বোগুলো অর্ডার করতে চাই:\n\n${orderBreakdownText}\n\nসর্বমোট মূল্য: ${formatPriceBDT(
      subtotal
    )}\n\nডেলিভারি ঠিকানা ও প্রক্রিয়া সম্পর্কে বিস্তারিত জানাবেন দয়া করে।`
  );

  const whatsappCheckoutUrl = `${WHATSAPP_Link}?text=${orderMessage}`;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent
        side="right"
        className="flex w-full sm:max-w-md flex-col p-0 bg-background border-l border-border"
      >
        {/* Header */}
        <SheetHeader className="p-5 border-b border-border/80 text-left">
          <div className="flex items-center justify-between mt-5">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-secondary" />
              <SheetTitle className="font-sans text-lg font-bold text-foreground">
                আপনার শপিং কার্ট
              </SheetTitle>
            </div>
            {totalItems > 0 && (
              <Badge
                variant="secondary"
                className="bg-primary/10 text-primary border border-primary/20 text-xs px-2.5 py-0.5"
              >
                {toBengaliNumber(totalItems)} টি আইটেম
              </Badge>
            )}
          </div>
        </SheetHeader>

        {/* Cart Body */}
        {items.length > 0 ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            <AnimatePresence initial={false}>
              {items.map((item) => {
                const imageSrc =
                  item.product.mainImage ||
                  (item.product.images && item.product.images[0]);

                return (
                  <motion.div
                    key={item.product._id}
                    initial={{ opacity: 0, height: 0, scale: 0.95 }}
                    animate={{ opacity: 1, height: "auto", scale: 1 }}
                    exit={{ opacity: 0, height: 0, scale: 0.95, marginBottom: 0 }}
                    transition={{ duration: 0.25, ease: EASING_BEZIER }}
                    className="flex gap-3.5 rounded-2xl border border-border/70 bg-card p-3.5 shadow-xs transition hover:border-border overflow-hidden"
                  >
                    {/* Thumbnail Image */}
                    <Link
                      href={`/products/${item.product._id}`}
                      onClick={closeCart}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted/40 border border-border/60"
                    >
                      {imageSrc ? (
                        <Image
                          src={imageSrc}
                          alt={item.product.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <Package className="h-6 w-6" />
                        </div>
                      )}
                    </Link>

                    {/* Info & Stepper */}
                    <div className="flex flex-1 flex-col justify-between overflow-hidden">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${item.product._id}`}
                            onClick={closeCart}
                            className="font-sans text-xs sm:text-sm font-semibold text-foreground line-clamp-1 hover:text-primary transition-colors"
                          >
                            {item.product.name}
                          </Link>
                          <motion.button
                            whileTap={{ scale: 0.85 }}
                            type="button"
                            onClick={() => {
                              removeItem(item.product._id);
                              showAlert.toast.info(`"${item.product.name}" কার্ট থেকে সরানো হয়েছে`);
                            }}
                            className="text-muted-foreground hover:text-destructive transition-colors p-0.5 cursor-pointer"
                            aria-label="মুছে ফেলুন"
                          >
                            <Trash2 className="h-4 w-4" />
                          </motion.button>
                        </div>

                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] text-secondary font-medium">
                            {getCategoryLabel(item.product.category)}
                          </span>
                          {item.product.colorName && (
                            <span className="text-[10px] text-muted-foreground">
                              · {item.product.colorName}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Price & Quantity Controls */}
                      <div className="flex items-center justify-between pt-2 mt-1 border-t border-border/40">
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
                            <div className="flex items-baseline gap-1.5">
                              <span className="font-sans text-xs sm:text-sm font-bold text-foreground">
                                {formatPriceBDT(effectivePrice * item.quantity)}
                              </span>
                              {hasDiscount && (
                                <span className="font-sans text-[10px] text-muted-foreground line-through">
                                  {formatPriceBDT(item.product.price * item.quantity)}
                                </span>
                              )}
                            </div>
                          );
                        })()}

                        {/* Stepper */}
                        <div className="flex items-center rounded-lg border border-border/80 bg-background">
                          <motion.button
                            whileTap={{ scale: 0.85 }}
                            type="button"
                            onClick={() =>
                              updateQuantity(item.product._id, item.quantity - 1)
                            }
                            className="flex h-7 w-7 items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                            aria-label="কমান"
                          >
                            <Minus className="h-3 w-3" />
                          </motion.button>
                          <span className="px-2 font-sans text-xs font-semibold text-foreground select-none">
                            {toBengaliNumber(item.quantity)}
                          </span>
                          <motion.button
                            whileTap={{ scale: 0.85 }}
                            type="button"
                            onClick={() =>
                              updateQuantity(item.product._id, item.quantity + 1)
                            }
                            className="flex h-7 w-7 items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                            aria-label="বাড়ান"
                          >
                            <Plus className="h-3 w-3" />
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Clear all action */}
            <div className="text-right pt-1">
              <button
                type="button"
                onClick={handleClearCart}
                className="text-[11px] text-muted-foreground hover:text-destructive transition underline cursor-pointer active:scale-95"
              >
                কার্ট খালি করুন
              </button>
            </div>

          </div>
        ) : (
          /* Empty Cart State */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="flex flex-1 flex-col items-center justify-center p-8 text-center"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary/10 text-secondary mb-4">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h3 className="font-sans text-base font-semibold text-foreground mb-1">
              আপনার কার্ট খালি আছে
            </h3>
            <p className="text-xs text-muted-foreground max-w-xs mb-6">
              পছন্দের শাড়ি কম্বোটি কার্টে যোগ করুন এবং সহজে অর্ডার সম্পন্ন করুন।
            </p>
            <Link
              href="/products"
              prefetch={true}
              onClick={closeCart}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 shadow-sm active:scale-97"
            >
              <span>কম্বো কালেকশন দেখুন</span>
              <ArrowRight className="h-3.5 w-3.5 text-secondary" />
            </Link>
          </motion.div>
        )}

        {/* Footer Summary & Checkout CTA */}
        {items.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-border/80 bg-card p-4 sm:p-5 space-y-3 mt-auto"
          >
            {/* Subtotal */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">মোট মূল্য (Subtotal):</span>
              <span className="font-sans text-lg font-bold text-foreground">
                {formatPriceBDT(subtotal)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground bg-muted/30 p-2 rounded-lg">
              <Sparkles className="h-3.5 w-3.5 text-secondary shrink-0" />
              <span>ডেলিভারি চার্জ: ঢাকা ও সিরাজগঞ্জ এর মধ্যে ৮০ টাকা, বাইরে ১৩৫ টাকা</span>
            </div>

            {/* Direct Checkout Button */}
            <Link
              href="/checkout"
              prefetch={true}
              onClick={closeCart}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-xs sm:text-sm font-bold text-primary-foreground shadow-md transition hover:bg-primary/95 active:scale-98"
            >
              <ShoppingBag className="h-4 w-4 text-secondary" />
              <span>অর্ডার করুন</span>
              <ArrowRight className="h-3.5 w-3.5 text-secondary" />
            </Link>

            {/* WhatsApp Checkout Button */}
            <a
              href={whatsappCheckoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-600/30 bg-emerald-600/10 py-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600/20 active:scale-98"
            >
              <WhatsappIcon size={16}/>
              <span>অথবা হোয়াটসঅ্যাপে অর্ডার করুন</span>
            </a>

            {/* Link to Full Cart Page */}
            <Link
              href="/cart"
              prefetch={true}
              onClick={closeCart}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-background py-2.5 text-xs font-medium text-foreground transition hover:bg-muted active:scale-98"
            >
              <span>সম্পূর্ণ কার্ট পেজ দেখুন</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </motion.div>
        )}
      </SheetContent>
    </Sheet>
  );
}
