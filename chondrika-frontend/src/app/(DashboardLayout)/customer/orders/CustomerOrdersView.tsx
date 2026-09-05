"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { IOrderData } from "@/types/order";
import { formatPriceBDT, toBengaliNumber } from "@/lib/utils";
import {
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  Package,
  MapPin,
  Phone,
  ChevronDown,
  ChevronUp,
  Search,
  ReceiptText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WhatsappIcon } from "@/assets/icons";
import { EASING_BEZIER, staggerContainer, staggerItem } from "@/components/motion/variants";
import Reveal from "@/components/motion/Reveal";

interface CustomerOrdersViewProps {
  initialOrders: IOrderData[];
  customerName?: string;
}

export default function CustomerOrdersView({
  initialOrders,
  customerName,
}: CustomerOrdersViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(
    initialOrders.length > 0 ? initialOrders[0].orderId : null 
  );

  // Filter orders by search term and delivery status
  const filteredOrders = initialOrders.filter((order) => {
    const matchesSearch =
      order.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.phone.includes(searchQuery) ||
      order.items.some((item) =>
        (item.name || "").toLowerCase().includes(searchQuery.toLowerCase())
      );

    const matchesStatus =
      statusFilter === "all" || order.deliveryStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "delivered":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>ডেলিভারি সম্পন্ন</span>
          </span>
        );
      case "shipped":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-600 border border-blue-500/20">
            <Truck className="w-3.5 h-3.5" />
            <span>শিপড / ট্রানজিটে</span>
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-600 border border-rose-500/20">
            <XCircle className="w-3.5 h-3.5" />
            <span>বাতিল করা হয়েছে</span>
          </span>
        );
      case "pending":
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 border border-amber-500/20">
            <Clock className="w-3.5 h-3.5" />
            <span>অপেক্ষমান (প্রক্রিয়াধীন)</span>
          </span>
        );
    }
  };

  const getTimelineStep = (status: string) => {
    if (status === "delivered") return 4;
    if (status === "shipped") return 3;
    if (status === "cancelled") return -1;
    return 2; // pending/confirmed
  };

  const toggleExpand = (orderId: string) => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <Reveal>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-primary tracking-tight">
              আমার অর্ডারসমূহ
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              {customerName ? `${customerName}, ` : ""}আপনার সাম্প্রতিক অর্ডার ও ডেলিভারি স্ট্যাটাস এখানে দেখতে পাবেন।
            </p>
          </div>
        </div>
      </Reveal>

      {/* Filter and Search Toolbar */}
      {initialOrders.length > 0 && (
        <Reveal delay={0.05} distance={12}>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card p-3 rounded-xl border border-border">
            {/* Search Box */}
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="অর্ডার আইডি (CHN-...) বা ফোন নম্বর খুঁজুন..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 text-xs border-border bg-background"
              />
            </div>

            {/* Status Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {[
                { id: "all", label: "সবগুলো" },
                { id: "pending", label: "অপেক্ষমান" },
                { id: "shipped", label: "শিপড" },
                { id: "delivered", label: "সম্পন্ন" },
              ].map((tab) => (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    statusFilter === tab.id
                      ? "bg-primary text-primary-foreground shadow-2xs"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </motion.button>
              ))}
            </div>
          </div>
        </Reveal>
      )}

      {/* Empty State when no orders exist at all */}
      {initialOrders.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="text-center py-16 px-4 rounded-2xl border border-dashed border-border bg-card"
        >
          <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 stroke-[1.5]" />
          </div>
          <h2 className="font-serif text-xl font-bold text-foreground">
            আপনার কোনো পূর্ববর্তী অর্ডার নেই
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto mt-2 mb-6">
            আমাদের দেশীয় ঐতিহ্যবাহী জামদানি, সিল্ক ও কাতান শাড়ির এক্সক্লুসিভ কালেকশন থেকে আপনার পছন্দের শাড়িটি বেছে নিন।
          </p>
          <Link href="/products">
            <Button className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold text-xs sm:text-sm px-6 h-10 rounded-xl cursor-pointer active:scale-97">
              কালেকশন দেখুন
            </Button>
          </Link>
        </motion.div>
      )}

      {/* Empty State when filter yields 0 results */}
      {initialOrders.length > 0 && filteredOrders.length === 0 && (
        <div className="text-center py-12 px-4 rounded-xl border border-border bg-card">
          <p className="text-sm text-muted-foreground">
            এই ফিল্টারে কোনো অর্ডার পাওয়া যায়নি।
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchQuery("");
              setStatusFilter("all");
            }}
            className="mt-2 text-xs text-primary underline active:scale-95"
          >
            ফিল্টার রিসেট করুন
          </Button>
        </div>
      )}

      {/* Orders List with Staggered Entrance */}
      <motion.div
        variants={staggerContainer(0.06, 0.05)}
        initial="hidden"
        animate="visible"
        className="space-y-4"
      >
        {filteredOrders.map((order) => {
          const isExpanded = expandedOrderId === order.orderId;
          const currentStep = getTimelineStep(order.deliveryStatus);
          const totalQuantity = order.items.reduce(
            (sum, item) => sum + item.quantity,
            0
          );
          const formattedDate = new Date(order.createdAt).toLocaleDateString(
            "bn-BD",
            {
              year: "numeric",
              month: "long",
              day: "numeric",
            }
          );

          const whatsappMessage = `হ্যালো চন্দ্রিকা টিম! আমি আমার অর্ডার (আইডি: ${order.orderId}) সম্পর্কে জানতে চাই।`;
          const whatsappUrl = `https://wa.me/8801571082103?text=${encodeURIComponent(
            whatsappMessage
          )}`;

          return (
            <motion.div
              key={order._id || order.orderId}
              variants={staggerItem}
              className="rounded-2xl border border-border bg-card overflow-hidden shadow-2xs transition-all hover:border-primary/40"
            >
              {/* Order Card Header */}
              <div
                onClick={() => toggleExpand(order.orderId)}
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-muted/30 transition-colors select-none"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
                    <ReceiptText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-sm sm:text-base text-primary">
                        #{order.orderId}
                      </span>
                      {getStatusBadge(order.deliveryStatus)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      অর্ডারের তারিখ: {formattedDate} • {toBengaliNumber(totalQuantity)} টি পণ্য
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4 pt-2 md:pt-0 border-t md:border-t-0 border-border/60">
                  <div className="text-left md:text-right">
                    <span className="text-[11px] text-muted-foreground block">
                      সর্বমোট বিল ({order.paymentMethod})
                    </span>
                    <span className="font-serif text-base sm:text-lg font-bold text-primary">
                      {formatPriceBDT(order.total)}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label="Toggle details"
                    className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Collapsible Order Details with Smooth Animation */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASING_BEZIER }}
                    className="overflow-hidden border-t border-border/80 bg-muted/10"
                  >
                    <div className="p-4 sm:p-6 space-y-6">
                      {/* Shipping Progress Indicator */}
                      {order.deliveryStatus !== "cancelled" ? (
                        <div className="bg-card p-4 rounded-xl border border-border/80">
                          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                            ডেলিভারি ট্র্যাকিং স্ট্যাটাস
                          </h4>
                          <div className="grid grid-cols-4 gap-2 text-center relative">
                            {[
                              { step: 1, title: "অর্ডার গৃহীত", desc: "কনফার্মড" },
                              { step: 2, title: "প্রসেসিং", desc: "প্যাকিং চলছে" },
                              { step: 3, title: "শিপড", desc: "কুরিয়ারে হস্তান্তর" },
                              { step: 4, title: "ডেলিভারি", desc: "পৌঁছে গেছে" },
                            ].map((item) => {
                              const isDone = currentStep >= item.step;
                              const isCurrent = currentStep === item.step;
                              return (
                                <div key={item.step} className="flex flex-col items-center">
                                  <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                                      isDone
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted text-muted-foreground border border-border"
                                    } ${isCurrent ? "ring-2 ring-primary/40" : ""}`}
                                  >
                                    {isDone ? (
                                      <CheckCircle2 className="w-4 h-4" />
                                    ) : (
                                      toBengaliNumber(item.step)
                                    )}
                                  </div>
                                  <span
                                    className={`text-[11px] sm:text-xs font-medium mt-1.5 ${
                                      isDone ? "text-primary font-semibold" : "text-muted-foreground"
                                    }`}
                                  >
                                    {item.title}
                                  </span>
                                  <span className="text-[10px] text-muted-foreground hidden sm:inline">
                                    {item.desc}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-xs text-destructive flex items-center gap-2">
                          <XCircle className="w-4 h-4 shrink-0" />
                          <span>এই অর্ডারটি বাতিল করা হয়েছে। কোনো প্রয়োজনে আমাদের সাথে যোগাযোগ করুন।</span>
                        </div>
                      )}

                      {/* Ordered Items List */}
                      <div>
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                          অর্ডারকৃত শাড়িসমূহ
                        </h4>
                        <div className="divide-y divide-border/60 rounded-xl border border-border/80 bg-card overflow-hidden">
                          {order.items.map((item, idx) => {
                            const itemImage =
                              item.image ||
                              (typeof item.product === "object" && item.product?.mainImage) ||
                              "/placeholder-saree.jpg";

                            const itemName =
                              item.name ||
                              (typeof item.product === "object" && item.product?.name) ||
                              "ঐতিহ্যবাহী শাড়ি";

                            const itemPrice = item.price;
                            const lineTotal = itemPrice * item.quantity;

                            return (
                              <div
                                key={idx}
                                className="p-3 sm:p-4 flex items-center justify-between gap-3"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="relative w-12 h-14 sm:w-14 sm:h-16 rounded-lg overflow-hidden bg-muted border border-border shrink-0">
                                    <Image
                                      src={itemImage}
                                      alt={itemName}
                                      fill
                                      sizes="64px"
                                      className="object-cover"
                                    />
                                  </div>
                                  <div>
                                    <h5 className="font-serif text-xs sm:text-sm font-semibold text-foreground line-clamp-1">
                                      {itemName}
                                    </h5>
                                    <p className="text-[11px] text-muted-foreground mt-0.5">
                                      পরিমাণ: {toBengaliNumber(item.quantity)} টি ×{" "}
                                      {formatPriceBDT(itemPrice)}
                                    </p>
                                  </div>
                                </div>

                                <span className="font-serif text-xs sm:text-sm font-bold text-foreground whitespace-nowrap">
                                  {formatPriceBDT(lineTotal)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Shipping Address & Bill Breakdown */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Delivery Address */}
                        <div className="p-4 rounded-xl bg-card border border-border/80 text-xs space-y-2">
                          <span className="font-semibold text-primary uppercase tracking-wider block text-[11px]">
                            ডেলিভারি ঠিকানা
                          </span>
                          <p className="font-medium text-foreground">
                            {order.customer.name}
                          </p>
                          <p className="text-muted-foreground flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 shrink-0 text-primary" />
                            <span>{order.customer.phone}</span>
                          </p>
                          <p className="text-muted-foreground flex items-start gap-1.5 leading-relaxed">
                            <MapPin className="w-3.5 h-3.5 shrink-0 text-primary mt-0.5" />
                            <span>
                              {order.customer.address}, {order.customer.thana},{" "}
                              {order.customer.zila}
                            </span>
                          </p>
                        </div>

                        {/* Cost Breakdown */}
                        <div className="p-4 rounded-xl bg-card border border-border/80 text-xs space-y-2">
                          <span className="font-semibold text-primary uppercase tracking-wider block text-[11px]">
                            হিসাব বিবরণী
                          </span>
                          <div className="flex justify-between text-muted-foreground">
                            <span>পণ্যের মোট মূল্য:</span>
                            <span>{formatPriceBDT(order.subtotal)}</span>
                          </div>
                          {Boolean(order.discountAmount && order.discountAmount > 0) && (
                            <div className="flex justify-between text-emerald-600 font-medium">
                              <span>
                                কুপন ছাড় {order.couponCode ? `(${order.couponCode})` : ""}:
                              </span>
                              <span>-{formatPriceBDT(order.discountAmount || 0)}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-muted-foreground">
                            <span>ডেলিভারি চার্জ:</span>
                            <span>{formatPriceBDT(order.deliveryCharge)}</span>
                          </div>
                          <div className="border-t border-border pt-2 flex justify-between font-bold text-foreground text-sm">
                            <span>সর্বমোট বিল:</span>
                            <span className="text-primary font-serif">
                              {formatPriceBDT(order.total)}
                            </span>
                          </div>
                          <p className="text-[10px] text-muted-foreground text-right">
                            পেমেন্ট পদ্ধতি: {order.paymentMethod} (ক্যাশ অন ডেলিভারি)
                          </p>
                        </div>
                      </div>

                      {/* WhatsApp Support Button */}
                      <div className="flex items-center justify-end gap-3 pt-2">
                        <motion.a
                          whileTap={{ scale: 0.96 }}
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#25D366]/10 text-[#128C7E] border border-[#25D366]/30 hover:bg-[#25D366]/20 transition-colors"
                        >
                          <WhatsappIcon size={25}/>
                          <span>এই অর্ডার সম্পর্কে হোয়াটসঅ্যাপে কথা বলুন</span>
                        </motion.a>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
