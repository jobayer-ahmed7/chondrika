"use client";

import { Suspense, useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { motion } from "motion/react";
import {
  CheckCircle2,
  PackageCheck,
  ArrowRight,
  Clock,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { WHATSAPP_Link } from "@/constants/links";
import { WhatsappIcon } from "@/assets/icons";
import { formatPriceBDT, toBengaliNumber } from "@/lib/utils";
import { fetchOrderById } from "@/services/order.service";
import { trackPurchase, trackContact } from "@/lib/pixel";
import { IOrderData } from "@/types/order";
import { EASING_BEZIER } from "@/components/motion/variants";
import Reveal from "@/components/motion/Reveal";

interface OrderProduct {
  _id?: string;
  name?: string;
  mainImage?: string;
}

interface OrderData {
  orderId?: string;
  customer?: {
    name?: string; 
    phone?: string;
    zila?: string;
    thana?: string;
    address?: string;
  };
  items?: Array<{
    product?: string | OrderProduct;
    quantity?: number;
    price?: number;
    name?: string;
    image?: string;
  }>;
  subtotal?: number;
  discountAmount?: number;
  couponCode?: string;
  deliveryCharge?: number;
  total?: number;
  createdAt?: string;
}

function ThankYouContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [order, setOrder] = useState<OrderData | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const cached = sessionStorage.getItem("chondrika_latest_order");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (!orderId || parsed.orderId === orderId) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return null;
  });

  const hasTrackedOrderRef = useRef<string | null>(null);

  useEffect(() => {
    if (order && order.orderId && hasTrackedOrderRef.current !== order.orderId) {
      hasTrackedOrderRef.current = order.orderId;
      trackPurchase(order as unknown as IOrderData);
    }
  }, [order]);

  useEffect(() => {
    if (orderId && (!order || order.orderId !== orderId)) {
      let isMounted = true;
      fetchOrderById(orderId).then((data) => {
        if (isMounted && data) {
          setOrder(data);
        }
      });
      return () => {
        isMounted = false;
      };
    }
  }, [orderId, order]);

  return (
    <main className="min-h-screen bg-background pb-20 pt-8 sm:pt-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        {/* Success Header Card with Spring Checkmark */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASING_BEZIER }}
          className="rounded-3xl border border-emerald-500/20 bg-emerald-500/5 p-6 sm:p-10 text-center space-y-4 shadow-xs"
        >
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 20,
              delay: 0.15,
            }}
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600"
          >
            <CheckCircle2 className="h-12 w-12" />
          </motion.div>

          <div className="space-y-1.5">
            <h1 className="font-sans text-2xl sm:text-3xl font-extrabold text-foreground">
              অর্ডার সফলভাবে সম্পন্ন হয়েছে!
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto">
              চন্দ্রিকা থেকে কেনাকাটা করার জন্য ধন্যবাদ। আপনার অর্ডারটি আমাদের সিস্টেমে সংরক্ষিত হয়েছে।
            </p>
          </div>

          {/* Order ID Badge */}
          {orderId && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="inline-flex items-center gap-2 rounded-2xl bg-card px-5 py-2.5 border border-border/80 shadow-xs"
            >
              <span className="text-xs text-muted-foreground">অর্ডার আইডি:</span>
              <span className="font-mono text-sm sm:text-base font-bold text-foreground tracking-wider">
                {orderId}
              </span>
            </motion.div>
          )}
        </motion.div>

        {/* Steps What Happens Next */}
        <Reveal delay={0.1} distance={15} className="mt-8">
          <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 space-y-4 shadow-xs">
            <h2 className="font-sans text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
              <Clock className="h-5 w-5 text-secondary" />
              <span>এখন কী ঘটবে? (পরবর্তী ধাপসমূহ)</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
              <div className="rounded-2xl bg-muted/25 border border-border/60 p-4 space-y-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-secondary/15 text-secondary font-bold text-xs">
                  ১
                </div>
                <h3 className="font-semibold text-foreground">ফোন ভেরিফিকেশন</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  আমাদের কাস্টমার কেয়ার টিম থেকে ফোন দিয়ে আপনার অর্ডার এবং ডেলিভারি ঠিকানা নিশ্চিত করা হবে।
                </p>
              </div>

              <div className="rounded-2xl bg-muted/25 border border-border/60 p-4 space-y-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-secondary/15 text-secondary font-bold text-xs">
                  ২
                </div>
                <h3 className="font-semibold text-foreground">প্যাকেজিং ও ডিসপ্যাচ</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  নিখুঁত কোয়ালিটি চেকের পর আপনার পণ্যটি যত্নের সাথে ডেলিভারি পার্টনারের কাছে পাঠানো হবে।
                </p>
              </div>

              <div className="rounded-2xl bg-muted/25 border border-border/60 p-4 space-y-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-secondary/15 text-secondary font-bold text-xs">
                  ৩
                </div>
                <h3 className="font-semibold text-foreground">ক্যাশ অন ডেলিভারি</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  রাইডার আপনার ঠিকানায় পৌঁছালে সবকিছু দেখে মূল্য পরিশোধ করবেন।
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Order Details Breakdown */}
        {order && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Customer & Delivery Information */}
            <div className="lg:col-span-6">
              <Reveal delay={0.15} distance={15} className="h-full">
                <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-4 h-full">
                  <h3 className="font-sans text-base font-bold text-foreground border-b border-border/70 pb-3 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-secondary" />
                    <span>ডেলিভারি তথ্য</span>
                  </h3>

                  <div className="space-y-3 text-xs sm:text-sm">
                    <div>
                      <span className="text-muted-foreground block text-[11px]">
                        গ্রাহকের নাম:
                      </span>
                      <strong className="text-foreground">
                        {order.customer?.name || "N/A"}
                      </strong>
                    </div>

                    <div>
                      <span className="text-muted-foreground block text-[11px]">
                        মোবাইল নম্বর:
                      </span>
                      <strong className="text-foreground font-mono">
                        {order.customer?.phone || "N/A"}
                      </strong>
                    </div>

                    <div>
                      <span className="text-muted-foreground block text-[11px]">
                        জেলা ও থানা:
                      </span>
                      <strong className="text-foreground">
                        {order.customer?.thana}, {order.customer?.zila}
                      </strong>
                    </div>

                    <div>
                      <span className="text-muted-foreground block text-[11px]">
                        বিস্তারিত ঠিকানা:
                      </span>
                      <p className="text-foreground mt-0.5">
                        {order.customer?.address || "N/A"}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-border/60">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 text-xs font-semibold">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>ক্যাশ অন ডেলিভারি (COD)</span>
                      </span>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Order Items & Total Box */}
            <div className="lg:col-span-6">
              <Reveal delay={0.2} distance={15} className="h-full">
                <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-4 h-full">
                  <h3 className="font-sans text-base font-bold text-foreground border-b border-border/70 pb-3 flex items-center gap-2">
                    <PackageCheck className="h-4 w-4 text-secondary" />
                    <span>পণ্য ও মূল্য বিবরণী</span>
                  </h3>

                  {/* Items */}
                  <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                    {order.items && order.items.length > 0 ? (
                      order.items.map((item, index) => {
                        const productName =
                          item.name ||
                          (typeof item.product === "object" && item.product
                            ? item.product.name
                            : "শাড়ি কম্বো");
                        const productImg =
                          item.image ||
                          (typeof item.product === "object" && item.product
                            ? item.product.mainImage
                            : "");

                        return (
                          <div
                            key={index}
                            className="flex items-center justify-between gap-3 text-xs bg-muted/20 p-2 rounded-xl"
                          >
                            <div className="flex items-center gap-2.5">
                              {productImg && (
                                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                                  <Image
                                    src={productImg}
                                    alt={productName || "শাড়ি"}
                                    fill
                                    sizes="40px"
                                    className="object-cover"
                                  />
                                </div>
                              )}
                              <div>
                                <p className="font-semibold text-foreground truncate max-w-[180px]">
                                  {productName}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  পরিমাণ: {toBengaliNumber(item.quantity || 1)} টি
                                </p>
                              </div>
                            </div>

                            <span className="font-bold text-foreground shrink-0">
                              {formatPriceBDT((item.price || 0) * (item.quantity || 1))}
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        অর্ডারের পণ্যাদি প্রক্রিয়াধীন রয়েছে।
                      </p>
                    )}
                  </div>

                  {/* Price Calculation Summary */}
                  <div className="space-y-1.5 pt-3 border-t border-border/70 text-xs">
                    {order.subtotal !== undefined && (
                      <div className="flex justify-between text-muted-foreground">
                        <span>সাবটোটাল:</span>
                        <span>{formatPriceBDT(order.subtotal)}</span>
                      </div>
                    )}

                    {Boolean(order.discountAmount && order.discountAmount > 0) && (
                      <div className="flex justify-between text-emerald-600 font-medium">
                        <span>
                          কুপন ছাড় {order.couponCode ? `(${order.couponCode})` : ""}:
                        </span>
                        <span>-{formatPriceBDT(order.discountAmount || 0)}</span>
                      </div>
                    )}

                    {order.deliveryCharge !== undefined && (
                      <div className="flex justify-between text-muted-foreground">
                        <span>ডেলিভারি চার্জ:</span>
                        <span>{formatPriceBDT(order.deliveryCharge)}</span>
                      </div>
                    )}

                    <div className="flex justify-between border-t border-border/70 pt-2 text-sm font-bold text-foreground">
                      <span>সর্বমোট প্রদেয়:</span>
                      <span className="font-sans text-base font-extrabold text-primary">
                        {formatPriceBDT(order.total || 0)}
                      </span>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        )}

        {/* Actions Buttons */}
        <Reveal delay={0.25} distance={15}>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/products"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-8 py-3.5 text-sm font-semibold text-primary-foreground shadow-md transition hover:bg-primary/90 active:scale-97"
            >
              <span>আরও শাড়ি কালেকশন দেখুন</span>
              <ArrowRight className="h-4 w-4 text-secondary" />
            </Link>

            <a
              href={WHATSAPP_Link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackContact("whatsapp")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-600/30 bg-emerald-600/10 px-8 py-3.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-600/20 active:scale-97"
            >
              <WhatsappIcon size={20} />
              <span>হোয়াটসঅ্যাপে কোনো প্রশ্ন থাকলে জানান</span>
            </a>
          </div>
        </Reveal>
      </div>
    </main>
  );
}

export default function ThankYouPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center text-sm text-muted-foreground">
          অর্ডার বিবরণী লোড হচ্ছে...
        </div>
      }
    >
      <ThankYouContent />
    </Suspense>
  );
}
