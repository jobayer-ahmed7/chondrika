"use client";

import { Suspense, useEffect, useState, useMemo, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCartStore } from "@/store/useCartStore";
import { BD_DISTRICTS } from "@/constants/bd-geo";
import { createGuestOrder } from "@/services/order.service";
import { fetchProductById } from "@/services/product.service";
import { validateCoupon } from "@/services/coupon.service";
import { IProduct } from "@/types/product";
import {
  trackInitiateCheckout,
  getFbpCookie,
  getFbcCookie,
} from "@/lib/pixel";
import {
  formatPriceBDT,
  getCategoryLabel,
  toBengaliNumber,
} from "@/lib/utils";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  ShieldCheck,
  Truck,
  ShoppingBag,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Zap,
  TicketPercent,
  Tag,
  X,
} from "lucide-react";
import showAlert from "@/lib/sweetalert";
import { useSession } from "next-auth/react";

import Loader from "@/components/shared/Loader";
import { motion } from "motion/react";
import Reveal from "@/components/motion/Reveal";

interface CheckoutItem {
  product: IProduct;
  quantity: number;
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const directProductId = searchParams.get("productId");
  const directQuantityParam = searchParams.get("quantity");
  const isDirectCheckout = Boolean(directProductId);

  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const { items: cartItems, clearCart } = useCartStore();
  const { data: session } = useSession();

  // Lazy initialize direct item from session storage if available
  const [directItem, setDirectItem] = useState<CheckoutItem | null>(() => {
    if (typeof window === "undefined" || !directProductId) return null;
    try {
      const cached = sessionStorage.getItem("chondrika_direct_item");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.product && parsed.product._id === directProductId) {
          return {
            product: parsed.product,
            quantity: Number(directQuantityParam) || parsed.quantity || 1,
          };
        }
      }
    } catch {
      // ignore error
    }
    return null;
  });

  const [isLoadingProduct, setIsLoadingProduct] = useState(
    Boolean(directProductId && !directItem)
  );

  // Fallback: If opened via link without sessionStorage, fetch the product directly
  useEffect(() => {
    if (directProductId && !directItem) {
      let isMounted = true;
      fetchProductById(directProductId).then((product) => {
        if (isMounted) {
          if (product) {
            setDirectItem({
              product,
              quantity: Math.max(1, Number(directQuantityParam) || 1),
            });
          } else {
            showAlert.error("পণ্য খুঁজে পাওয়া যায়নি", "পণ্যটি বর্তমানে উপলব্ধ নেই।");
          }
          setIsLoadingProduct(false);
        }
      });
      return () => {
        isMounted = false;
      };
    }
  }, [directProductId, directItem, directQuantityParam]);

  // Active items for this specific checkout session
  const activeItems: CheckoutItem[] = useMemo(() => {
    return isDirectCheckout
      ? directItem
        ? [directItem]
        : []
      : isHydrated
      ? cartItems
      : [];
  }, [isDirectCheckout, directItem, isHydrated, cartItems]);

  // 5 Input Fields State
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [zila, setZila] = useState("dhaka");
  const [thana, setThana] = useState("");
  const [customThana, setCustomThana] = useState("");
  const [address, setAddress] = useState("");

  // Anti-bot Honeypot Field (hidden from real users)
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");

  // Submission & Validation States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Field validation errors
  const [errors, setErrors] = useState<{
    name?: string;
    phone?: string;
    zila?: string;
    thana?: string;
    address?: string;
  }>({});

  // Coupon State
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    discountType?: string;
  } | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  const selectedDistrictObj =
    BD_DISTRICTS.find((d) => d.id === zila) || BD_DISTRICTS[0];
  const isLowDeliveryDistrict =
    selectedDistrictObj.id === "dhaka" ||
    selectedDistrictObj.id === "sirajganj" ||
    Boolean(selectedDistrictObj.isDhaka);

  // Delivery Charge: 80 BDT for Dhaka and Sirajganj, 135 BDT for outside
  const deliveryCharge = isLowDeliveryDistrict ? 80 : 135;

  const getEffectivePrice = (product: IProduct) =>
    product.discountPrice &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

  const totalItems = activeItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const subtotal = activeItems.reduce(
    (sum, item) => sum + getEffectivePrice(item.product) * item.quantity,
    0
  );

  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount) + deliveryCharge;

  const handleApplyCoupon = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!couponInput.trim()) {
      showAlert.warning("কুপন কোড আবশ্যক", "অনুগ্রহ করে একটি কুপন কোড লিখুন");
      return;
    }

    setIsValidatingCoupon(true);

    try {
      const res = await validateCoupon(couponInput.trim().toUpperCase(), subtotal);
      if (!res.success || !res.data) {
        showAlert.error("অবৈধ কুপন", res.message || "কুপন কোডটি সঠিক নয় বা এর মেয়াদ শেষ হয়ে গেছে।");
        return;
      }

      setAppliedCoupon({
        code: res.data.code,
        discountAmount: res.data.discountAmount,
        discountType: res.data.discountType,
      });

      showAlert.success(
        "কুপন যোগ হয়েছে!",
        `কুপন "${res.data.code}" সফলভাবে প্রয়োগ করা হয়েছে! ${formatPriceBDT(
          res.data.discountAmount
        )} ছাড় পেয়েছেন।`
      );
    } catch {
      showAlert.error("কুপন যাচাই ত্রুটি", "কুপন যাচাই করতে সমস্যা হয়েছে, আবার চেষ্টা করুন।");
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    showAlert.toast.info("কুপনটি মুছে ফেলা হয়েছে");
  };


  // Track InitiateCheckout event on checkout page load
  useEffect(() => {
    if (activeItems.length > 0) {
      trackInitiateCheckout(activeItems, subtotal);
    }
  }, [activeItems, subtotal]);

  // Validate fields according to user rules
  const validateForm = () => {
    const newErrors: typeof errors = {};

    // 1. Name
    if (!name.trim() || name.trim().length < 2) {
      newErrors.name = "অনুগ্রহ করে আপনার পুরো নাম লিখুন (কমপক্ষে ২ অক্ষর)";
    }

    // 2. Phone: Must start with "01" and total 11 digits
    const cleanedPhone = phone.trim();
    const phoneRegex = /^01\d{9}$/;
    if (!cleanedPhone) {
      newErrors.phone = "মোবাইল নম্বর দেওয়া বাধ্যতামূলক";
    } else if (!phoneRegex.test(cleanedPhone)) {
      newErrors.phone =
        "মোবাইল নম্বরটি অবশ্যই '01' দিয়ে শুরু এবং মোট ১১ ডিজিটের হতে হবে (যেমন: 01712345678)";
    }

    // 3. Zila
    if (!zila) {
      newErrors.zila = "অনুগ্রহ করে আপনার জেলা নির্বাচন করুন";
    }

    // 4. Thana
    const effectiveThana = thana === "other" ? customThana : thana;
    if (!effectiveThana || effectiveThana.trim().length < 2) {
      newErrors.thana = "অনুগ্রহ করে আপনার থানা বা উপজেলা উল্লেখ করুন";
    }

    // 5. Details Address
    if (!address.trim() || address.trim().length < 5) {
      newErrors.address =
        "বাসা/রোড/এলাকার নামসহ বিস্তারিত ঠিকানা লিখুন (কমপক্ষে ৫ অক্ষর)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (activeItems.length === 0) {
      showAlert.warning("কার্ট খালি", "অর্ডারের জন্য কোনো পণ্য পাওয়া যায়নি।");
      return;
    }

    if (!validateForm()) {
      showAlert.warning("তথ্য অসম্পূর্ণ", "অনুগ্রহ করে ডেলিভারি ফর্মের প্রয়োজনীয় লাল চিহ্নিত তথ্যগুলো সঠিকভাবে পূরণ করুন।");
      return;
    }

    setIsSubmitting(true);

    try {
      const effectiveThana = thana === "other" ? customThana : thana;

      const orderPayload = {
        user: session?.user?.id || undefined,
        customer: {
          name: name.trim(),
          phone: phone.trim(),
          zila: `${selectedDistrictObj.nameBn} (${selectedDistrictObj.nameEn})`,
          thana: effectiveThana.trim(),
          address: address.trim(),
        },
        items: activeItems.map((item) => ({
          product: item.product._id,
          quantity: item.quantity,
          price: getEffectivePrice(item.product),
          name: item.product.name,
          image:
            item.product.mainImage ||
            (item.product.images && item.product.images[0]) ||
            "",
        })),
        subtotal,
        discountAmount: discountAmount || 0,
        couponCode: appliedCoupon ? appliedCoupon.code : undefined,
        deliveryCharge,
        total: grandTotal,
        paymentMethod: "COD" as const,
        website: websiteHoneypot, // Honeypot field sent to backend
        fbp: getFbpCookie(),
        fbc: getFbcCookie(),
        eventSourceUrl: typeof window !== "undefined" ? window.location.href : undefined,
      };


      const response = await createGuestOrder(orderPayload, session?.accessToken);

      if (!response.success || !response.data) {
        setErrorMessage(
          response.message ||
            "অর্ডার প্রক্রিয়া সম্পন্ন করা সম্ভব হয়নি। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।"
        );
        showAlert.error("অর্ডার ত্রুটি", response.message || "অর্ডার সম্পন্ন হতে ত্রুটি দেখা দিয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।");
        setIsSubmitting(false);
        return;
      }

      // Save order snapshot to sessionStorage for immediate display on thank you page
      try {
        sessionStorage.setItem(
          "chondrika_latest_order",
          JSON.stringify(response.data)
        );
      } catch (err) {
        console.warn("Could not save order snapshot to sessionStorage:", err);
      }

      // Clean up direct order session if in direct mode
      if (isDirectCheckout) {
        try {
          sessionStorage.removeItem("chondrika_direct_item");
        } catch {
          // ignore
        }
      } else {
        // Only clear persistent cart if the user checked out their cart!
        clearCart();
      }

      showAlert.toast.success("আপনার অর্ডারটি সফলভাবে সম্পন্ন হয়েছে!");

      // Redirect to Thank You page with order ID
      router.push(`/checkout/thank-you?orderId=${response.data.orderId}`);
    } catch (err) {
      console.error("Order submission error:", err);
      setErrorMessage(
        "নেটওয়ার্ক বা সার্ভারে সমস্যা দেখা দিয়েছে। আপনার ইন্টারনেট চেক করুন এবং পুনরায় চেষ্টা করুন।"
      );
      showAlert.error("সার্ভার সমস্যা", "নেটওয়ার্ক বা সার্ভারে সমস্যা দেখা দিয়েছে। অনুগ্রহ করে আপনার ইন্টারনেট কানেকশন চেক করে আবার চেষ্টা করুন।");
      setIsSubmitting(false);
    }
  };


  if (!isHydrated || isLoadingProduct) {
    return (
      <main className="min-h-[60vh] bg-background flex items-center justify-center">
        <Loader text="চেকআউট পেজ লোড হচ্ছে..."/>
      </main>
    );
  }

  // If no items are selected and not submitting
  if (activeItems.length === 0 && !isSubmitting) {
    return (
      <main className="min-h-[70vh] bg-background flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full text-center space-y-5 rounded-3xl border border-dashed border-border/80 bg-card p-10 shadow-xs">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary/15 text-secondary">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h2 className="font-sans text-xl font-bold text-foreground">
              অর্ডারের জন্য কোনো পণ্য পাওয়া যায়নি
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              চেকআউট করতে প্রথমে আপনার পছন্দের শাড়িটি নির্বাচন করুন বা কার্টে যোগ করুন।
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-xs sm:text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 shadow-sm"
          >
            <span>সকল শাড়ি কালেকশন দেখুন</span>
            <ArrowLeft className="h-4 w-4 rotate-180" />
          </Link>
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
                  <Link href={isDirectCheckout ? "/products" : "/cart"}>
                    {isDirectCheckout ? "পণ্যতালিকা" : "শপিং কার্ট"}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="font-medium">
                  {isDirectCheckout ? "সরাসরি অর্ডার" : "সহজ চেকআউট"}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Header Banner */}
        <Reveal>
          <div className="mb-6 sm:mb-8">
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {isDirectCheckout ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/15 text-foreground text-[11px] font-semibold">
                  <Zap className="h-3 w-3 text-secondary" />
                  <span>একক পণ্য সরাসরি অর্ডার</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-semibold">
                  <ShoppingBag className="h-3 w-3" />
                  <span>কার্টের সকল পণ্য অর্ডার করুন</span>
                </div>
              )}
            </div>

            <h1 className="font-sans text-2xl sm:text-3xl font-bold text-foreground">
              অর্ডার নিশ্চিতকরণ ফর্ম
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              নিচের তথ্যগুলো দিয়ে খুব সহজেই ক্যাশ অন ডেলিভারিতে অর্ডার করুন
            </p>

            {/* Mode Switch Notice for Direct Mode */}
            {isDirectCheckout && cartItems.length > 0 && (
              <div className="mt-3 p-3 rounded-xl bg-muted/40 border border-border/70 text-xs flex items-center justify-between gap-3">
                <span className="text-muted-foreground">
                  আপনার কার্টে আরও <strong>{toBengaliNumber(cartItems.length)}</strong> টি পণ্য রয়েছে। আপনি কি সম্পূর্ণ কার্ট অর্ডার করতে চান?
                </span>
                <Link
                  href="/cart"
                  className="shrink-0 font-semibold text-primary hover:underline"
                >
                  কার্ট চেকআউটে যান &rarr;
                </Link>
              </div>
            )}
          </div>
        </Reveal>

        {/* Global Error Banner */}
        {errorMessage && (
          <div className="mb-6 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive flex items-start gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">অর্ডার প্রক্রিয়ায় সমস্যা হয়েছে:</p>
              <p className="text-xs">{errorMessage}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: 5 Input Fields Checkout Form */}
          <div className="lg:col-span-7">
            <Reveal distance={15}>
              <form
                onSubmit={handleOrderSubmit}
                noValidate
                className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-xs space-y-6"
              >
                {/* Anti-Bot Honeypot Field (invisible to genuine visitors) */}
                <div
                  style={{
                    position: "absolute",
                    left: "-9999px",
                    opacity: 0,
                    pointerEvents: "none",
                    height: 0,
                    width: 0,
                    overflow: "hidden",
                  }}
                  aria-hidden="true"
                >
                  <label htmlFor="website">Website Address</label>
                  <input
                    id="website"
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteHoneypot}
                    onChange={(e) => setWebsiteHoneypot(e.target.value)}
                  />
                </div>

                <div className="border-b border-border/70 pb-4">
                  <h2 className="font-sans text-lg font-bold text-foreground flex items-center gap-2">
                    <span>ডেলিভারির প্রয়োজনীয় তথ্য</span>
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    পণ্য হাতে পাওয়ার জন্য সঠিক নাম, মোবাইল ও ঠিকানা দিন
                  </p>
                </div>

                <div className="space-y-5">
                  {/* 1. Customer Name */}
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-xs sm:text-sm font-semibold text-foreground mb-1.5"
                    >
                    আপনার নাম (Customer Name){" "}
                      <span className="text-destructive">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name)
                          setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      className={`w-full rounded-xl border bg-background px-4 py-3 text-xs sm:text-sm text-foreground transition focus:outline-hidden focus:ring-2 ${
                        errors.name
                          ? "border-destructive focus:ring-destructive/30"
                          : "border-border/80 focus:border-primary focus:ring-primary/20"
                      }`}
                    />
                    {errors.name && (
                      <p className="text-[11px] text-destructive mt-1.5 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>

                  {/* 2. Phone Number: Enforcing "01" and 11 digits */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="phone"
                        className="block text-xs sm:text-sm font-semibold text-foreground"
                      >
                      মোবাইল নম্বর (Phone Number){" "}
                        <span className="text-destructive">*</span>
                      </label>
                    </div>
                    <div className="relative">
                      <input
                        id="phone"
                        type="tel"
                        required
                        maxLength={11}
                        value={phone}
                        onChange={(e) => {
                          // Allow only numbers
                          const numeric = e.target.value.replace(/\D/g, "");
                          setPhone(numeric);
                          if (errors.phone)
                            setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        className={`w-full rounded-xl border bg-background px-4 py-3 text-xs sm:text-sm font-mono tracking-wider text-foreground transition focus:outline-hidden focus:ring-2 ${
                          errors.phone
                            ? "border-destructive focus:ring-destructive/30"
                            : "border-border/80 focus:border-primary focus:ring-primary/20"
                        }`}
                      />
                      {phone.length === 11 && /^01\d{9}$/.test(phone) && (
                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-600 flex items-center gap-1 text-xs font-semibold">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>সঠিক</span>
                        </span>
                      )}
                    </div>
                    {errors.phone ? (
                      <p className="text-[11px] text-destructive mt-1.5 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        <span>{errors.phone}</span>
                      </p>
                    ) : (
                      <p className="text-[11px] text-muted-foreground mt-1">
                        রাইডার এই নম্বরে কল করে পার্সেল ডেলিভারি করবেন।
                      </p>
                    )}
                  </div>

                  {/* 3. Zila / District & 4. Thana / Upazila in Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* 3. Zila */}
                    <div>
                      <label
                        htmlFor="zila"
                        className="block text-xs sm:text-sm font-semibold text-foreground mb-1.5"
                      >
                      জেলা (District) <span className="text-destructive">*</span>
                      </label>
                      <select
                        id="zila"
                        value={zila}
                        onChange={(e) => {
                          const newZila = e.target.value;
                          setZila(newZila);
                          setThana("");
                          setCustomThana("");
                          if (errors.zila)
                            setErrors((prev) => ({ ...prev, zila: undefined }));
                        }}
                        className="w-full rounded-xl border border-border/80 bg-background px-3 py-3 text-xs sm:text-sm text-foreground transition focus:border-primary focus:outline-hidden focus:ring-2 focus:ring-primary/20 cursor-pointer"
                      >
                        {BD_DISTRICTS.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.nameBn} ({d.nameEn})
                          </option>
                        ))}
                      </select>
                      <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
                        <Truck className="h-3 w-3 text-secondary shrink-0" />
                        <span>ঢাকা ও সিরাজগঞ্জ ৮০৳, অন্যান্য জেলা ১৩৫৳</span>
                      </p>
                      {errors.zila && (
                        <p className="text-[11px] text-destructive mt-1.5">
                          {errors.zila}
                        </p>
                      )}
                    </div>

                    {/* 4. Thana / Upazila */}
                    <div>
                      <label
                        htmlFor="thana"
                        className="block text-xs sm:text-sm font-semibold text-foreground mb-1.5"
                      >
                       থানা বা উপজেলা (Thana){" "}
                        <span className="text-destructive">*</span>
                      </label>
                      {selectedDistrictObj.thanas &&
                      selectedDistrictObj.thanas.length > 0 ? (
                        <select
                          id="thana"
                          value={thana}
                          onChange={(e) => {
                            setThana(e.target.value);
                            if (errors.thana)
                              setErrors((prev) => ({
                                ...prev,
                                thana: undefined,
                              }));
                          }}
                          className={`w-full rounded-xl border bg-background px-3 py-3 text-xs sm:text-sm text-foreground transition focus:outline-hidden focus:ring-2 cursor-pointer ${
                            errors.thana
                              ? "border-destructive focus:ring-destructive/30"
                              : "border-border/80 focus:border-primary focus:ring-primary/20"
                          }`}
                        >
                          <option value="">-- থানা নির্বাচন করুন --</option>
                          {selectedDistrictObj.thanas.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                          <option value="other">অন্যান্য (নিজে লিখুন)</option>
                        </select>
                      ) : (
                        <input
                          id="thana"
                          type="text"
                          placeholder="আপনার থানা বা উপজেলার নাম"
                          value={thana}
                          onChange={(e) => {
                            setThana(e.target.value);
                            if (errors.thana)
                              setErrors((prev) => ({
                                ...prev,
                                thana: undefined,
                              }));
                          }}
                          className="w-full rounded-xl border border-border/80 bg-background px-4 py-3 text-xs sm:text-sm text-foreground transition focus:border-primary focus:outline-hidden focus:ring-2 focus:ring-primary/20"
                        />
                      )}

                      {/* Custom thana text input if 'other' selected */}
                      {thana === "other" && (
                        <input
                          type="text"
                          placeholder="আপনার থানার নাম লিখুন"
                          value={customThana}
                          onChange={(e) => setCustomThana(e.target.value)}
                          className="mt-2 w-full rounded-xl border border-border/80 bg-background px-4 py-2.5 text-xs sm:text-sm text-foreground transition focus:border-primary focus:outline-hidden"
                        />
                      )}

                      {errors.thana && (
                        <p className="text-[11px] text-destructive mt-1.5 flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          <span>{errors.thana}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 5. Detailed Address Field */}
                  <div>
                    <label
                      htmlFor="address"
                      className="block text-xs sm:text-sm font-semibold text-foreground mb-1.5"
                    >
                      বিস্তারিত ঠিকানা (House, Road, Area, Landmark){" "}
                      <span className="text-destructive">*</span>
                    </label>
                    <textarea
                      id="address"
                      rows={3}
                      required
                      placeholder="যেমন: বাসা নং ১২, রোড নং ৫, ব্লক সি, ধানমন্ডি (অথবা এলাকার স্পষ্ট ল্যান্ডমার্কসহ পূর্ণ ঠিকানা)"
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (errors.address)
                          setErrors((prev) => ({ ...prev, address: undefined }));
                      }}
                      className={`w-full rounded-xl border bg-background px-4 py-3 text-xs sm:text-sm text-foreground transition focus:outline-hidden focus:ring-2 ${
                        errors.address
                          ? "border-destructive focus:ring-destructive/30"
                          : "border-border/80 focus:border-primary focus:ring-primary/20"
                      }`}
                    />
                    {errors.address && (
                      <p className="text-[11px] text-destructive mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        <span>{errors.address}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Payment Method Preview */}
                <div className="rounded-2xl border border-secondary/30 bg-secondary/5 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-foreground flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      পেমেন্ট মেথড: ক্যাশ অন ডেলিভারি (Cash on Delivery)
                    </span>
                    <span className="rounded-md bg-secondary/20 px-2 py-0.5 text-[10px] font-bold text-foreground">
                      COD
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    পণ্য হাতে পেয়ে দেখে মূল্য পরিশোধ করার সম্পূর্ণ সুবিধা। কোনো অগ্রিম পেমেন্ট প্রয়োজন নেই।
                  </p>
                </div>

                {/* Submit Button */}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2.5 rounded-2xl bg-primary py-4 text-sm font-bold text-primary-foreground shadow-md transition hover:bg-primary/95 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>অর্ডার নিশ্চিত করা হচ্ছে...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-secondary" />
                      <span>অর্ডার কনফার্ম করুন • {formatPriceBDT(grandTotal)}</span>
                    </>
                  )}
                </motion.button>

                <p className="text-center text-[11px] text-muted-foreground">
                  অর্ডার নিশ্চিত করার মাধ্যমে আপনি আমাদের শর্তাবলীর সাথে সম্মত হচ্ছেন।
                </p>
              </form>
            </Reveal>
          </div>

          {/* Right Column: Order Summary & Trust Badges */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            <Reveal distance={15} delay={0.1}>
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
                    <form
                      onSubmit={handleApplyCoupon}
                      className="flex items-center gap-2"
                    >
                      <div className="relative flex-1">
                        <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                        <input
                          type="text"
                          placeholder="কুপন কোড লিখুন..."
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                          className="w-full rounded-xl border border-border/80 bg-background pl-8 pr-3 py-2 text-xs uppercase tracking-wider text-foreground placeholder:normal-case placeholder:tracking-normal focus:border-primary focus:outline-hidden focus:ring-2 focus:ring-primary/20 font-mono"
                        />
                      </div>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        type="submit"
                        disabled={isValidatingCoupon || !couponInput.trim()}
                        className="shrink-0 rounded-xl bg-secondary/15 px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-secondary/25 transition disabled:opacity-50 cursor-pointer flex items-center gap-1"
                      >
                        {isValidatingCoupon ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <span>প্রয়োগ করুন</span>
                        )}
                      </motion.button>
                    </form>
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
                        ? selectedDistrictObj.id === "sirajganj"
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
              <div className="grid grid-cols-2 gap-3">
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
            </Reveal>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-[60vh] bg-background flex items-center justify-center">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span>চেকআউট পেজ লোড হচ্ছে...</span>
          </div>
        </main>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
