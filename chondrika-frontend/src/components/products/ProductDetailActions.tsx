"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { IProduct } from "@/types/product";
import { useCartStore } from "@/store/useCartStore";
import { formatPriceBDT, toBengaliNumber } from "@/lib/utils";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { WHATSAPP_Link } from "@/constants/links";
import { WhatsappIcon } from "@/assets/icons";
import { trackAddToCart, trackInitiateCheckout, trackContact } from "@/lib/pixel";
import showAlert from "@/lib/sweetalert";

interface ProductDetailActionsProps {
  product: IProduct;
}

export default function ProductDetailActions({
  product,
}: ProductDetailActionsProps) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((state) => state.addItem);

  const maxStock = product.stock > 0 ? product.stock : 99;
  const isOutOfStock = !product.isAvailable || product.stock <= 0;

  const handleDecrease = () => {
    if (quantity > 1) setQuantity((prev) => prev - 1);
  };

  const handleIncrease = () => {
    if (quantity < maxStock) setQuantity((prev) => prev + 1);
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem(product, quantity);
    trackAddToCart(product, quantity);
    showAlert.toast.success(`"${product.name}" (${toBengaliNumber(quantity)} টি) কার্টে যোগ করা হয়েছে!`);
  };


  const handleBuyNow = () => {
    if (isOutOfStock) return;
    try {
      sessionStorage.setItem(
        "chondrika_direct_item",
        JSON.stringify({ product, quantity })
      );
    } catch (err) {
      console.warn("Could not set direct item in session", err);
    }
    trackInitiateCheckout([{ product, quantity }], effectivePrice * quantity);
    router.push(`/checkout?productId=${product._id}&quantity=${quantity}`);
  };

  const effectivePrice =
    product.discountPrice &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

  const orderMessage = encodeURIComponent(
    `হ্যালো! আমি চন্দ্রিকা থেকে "${product.name}" (${toBengaliNumber(
      quantity
    )} টি, মোট মূল্য: ${formatPriceBDT(
      effectivePrice * quantity
    )}) কম্বোটি অর্ডার করতে চাই। স্টক ও ডেলিভারি প্রক্রিয়া সম্পর্কে জানাবেন দয়া করে।`
  );

  const whatsappUrl = `${WHATSAPP_Link}?text=${orderMessage}`;

  return (
    <div className="space-y-4 pt-2">
      {/* Quantity Selector & Add to Cart row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Quantity Stepper */}
        <div className="flex items-center justify-between sm:justify-start border border-border/80 rounded-xl bg-card p-1">
          <span className="text-xs text-muted-foreground px-3 sm:hidden">
            পরিমাণ:
          </span>
          <div className="flex items-center">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={handleDecrease}
              disabled={quantity <= 1 || isOutOfStock}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-foreground hover:bg-muted disabled:opacity-40 transition-colors cursor-pointer"
              aria-label="পরিমাণ কমান"
            >
              <Minus className="h-4 w-4" />
            </motion.button>
            <span className="w-10 text-center font-sans text-sm font-bold text-foreground select-none">
              {toBengaliNumber(quantity)}
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={handleIncrease}
              disabled={quantity >= maxStock || isOutOfStock}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-foreground hover:bg-muted disabled:opacity-40 transition-colors cursor-pointer"
              aria-label="পরিমাণ বাড়ান"
            >
              <Plus className="h-4 w-4" />
            </motion.button>
          </div>
        </div>

        {/* Add to Cart Button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border-2 border-primary bg-primary/5 hover:bg-primary/10 px-5 py-3 font-sans text-sm font-semibold text-primary transition-all disabled:opacity-40 cursor-pointer shadow-xs"
        >
          <ShoppingCart className="h-4 w-4 text-secondary" />
          <span>কার্টে যোগ করুন</span>
        </motion.button>

        {/* Buy Now / Quick Drawer Button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleBuyNow}
          disabled={isOutOfStock}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-sans text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all disabled:opacity-40 cursor-pointer shadow-md"
        >
          <span>এখনই কিনুন</span>
        </motion.button>
      </div>

      {/* Direct WhatsApp ordering */}
      <div className="pt-2 space-y-2">
        <h4 className="font-sans text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          অথবা সরাসরি মেসেজ দিয়ে অর্ডার করুন
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <motion.a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            whileTap={{ scale: 0.97 }}
            onClick={() => trackContact("whatsapp")}
            className="flex items-center justify-center gap-2.5 rounded-xl bg-emerald-600 px-4 py-3 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <WhatsappIcon size={20}/>
            <span>হোয়াটসঅ্যাপে অর্ডার করুন</span>
          </motion.a>
        </div>
      </div>
    </div>
  );
}
