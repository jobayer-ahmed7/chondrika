import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchAllProducts, fetchProductById } from "@/services/product.service";
import ProductGallery from "@/components/products/ProductGallery";
import ProductCard from "@/components/products/ProductCard";
import ProductDetailActions from "@/components/products/ProductDetailActions";
import ProductViewTracker from "@/components/products/ProductViewTracker";
import { formatPriceBDT, getCategoryLabel } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  CheckCircle2,
  HeartHandshake,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
  ArrowLeft,
} from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import { StaggerContainer, StaggerItem } from "@/components/motion/Stagger";
import CouponBanner from "@/components/shared/CouponBanner";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProductById(id);

  if (!product) {
    return {
      title: "কম্বো পাওয়া যায়নি | Chondrika",
    };
  }

  return {
    title: `${product.name} | Chondrika`,
    description:
      product.description ||
      `চন্দ্রিকার ঐতিহ্যবাহী প্রিমিয়াম ${product.name} শাড়ি কম্বো কালেকশন।`,
    openGraph: {
      title: `${product.name} - ${formatPriceBDT(
        product.discountPrice && product.discountPrice > 0
          ? product.discountPrice
          : product.price
      )}`,
      description: product.description,
      images: product.mainImage ? [product.mainImage] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await fetchProductById(id);

  if (!product) {
    notFound();
  } 

  const allProducts = await fetchAllProducts();
  const relatedProducts = allProducts
    .filter((p) => p._id !== product._id && p.category === product.category)
    .slice(0, 4);

  return (
    <main className="min-h-screen pb-20">
      <ProductViewTracker product={product} />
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
                <BreadcrumbPage className="max-w-50 sm:max-w-xs truncate font-medium">
                  {product.name}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      {/* Main Product Info Section */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        {/* Back Link */}
        <Reveal distance={10}>
          <div className="mb-6">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors active:scale-98"
            >
              <ArrowLeft className="h-4 w-4" />
              সব কম্বোতে ফিরে যান
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <Reveal direction="none" duration={0.4}>
              <ProductGallery
                name={product.name}
                images={product.images}
                mainImage={product.mainImage}
              />
            </Reveal>
          </div>

          {/* Right Column: Details & Ordering */}
          <div className="lg:col-span-6 space-y-6">
            <Reveal>
              {/* Header / Badges */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="secondary"
                    className="bg-primary text-primary-foreground text-xs px-3 py-1"
                  >
                    {getCategoryLabel(product.category)}
                  </Badge>
                  {product.colorName && (
                    <Badge variant="outline" className="border-border text-xs px-2.5 py-1">
                      রং: {product.colorName}
                    </Badge>
                  )}
                </div>

                <h1 className="font-sans text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground leading-snug">
                  {product.name}
                </h1>

                {/* Price Banner */}
                {(() => {
                  const hasDiscount = Boolean(
                    product.discountPrice &&
                      product.discountPrice > 0 &&
                      product.discountPrice < product.price
                  );
                  const effectivePrice = hasDiscount
                    ? product.discountPrice!
                    : product.price;
                  const discountAmount = hasDiscount
                    ? product.price - product.discountPrice!
                    : 0;

                  return (
                    <div className="flex flex-wrap items-baseline gap-3 rounded-2xl bg-secondary/10 border border-secondary/20 p-4">
                      <span className="font-sans text-3xl sm:text-4xl font-extrabold text-foreground">
                        {formatPriceBDT(effectivePrice)}
                      </span>
                      {hasDiscount && (
                        <span className="font-sans text-lg sm:text-xl text-muted-foreground line-through">
                          {formatPriceBDT(product.price)}
                        </span>
                      )}
                      {hasDiscount && (
                        <Badge className="bg-amber-600 text-white font-bold text-xs px-2.5 py-0.5 border-0 shadow-xs">
                          ৳{discountAmount} ছাড়
                        </Badge>
                      )}
                    </div>
                  );
                })()}
              </div>
            </Reveal>

            {/* Combo Included Items Box */}
            {product.comboIncludes && product.comboIncludes.length > 0 && (
              <Reveal delay={0.05}>
                <div className="rounded-2xl border border-secondary/30 bg-card p-5 shadow-xs space-y-3.5">
                  <div className="flex items-center gap-2 text-foreground font-semibold text-sm sm:text-base border-b border-border/60 pb-2.5">
                    <Sparkles className="h-4 w-4 text-secondary" />
                    <span>এই কম্বো প্যাকেজে যা যা পাচ্ছেন:</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {product.comboIncludes.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 rounded-xl bg-muted/40 p-2.5 text-xs sm:text-sm font-medium text-foreground"
                      >
                        <CheckCircle2 className="h-4 w-4 text-secondary shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            )}

            {/* Description */}
            {product.description && (
              <Reveal delay={0.1}>
                <div className="space-y-2.5">
                  <h3 className="font-sans text-base font-semibold text-foreground">
                    কম্বোর বিস্তারিত বিবরণ
                  </h3>
                  <div className="rounded-2xl border border-border/70 bg-card p-5 text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                    {product.description}
                  </div>
                </div>
              </Reveal>
            )}

            {/* Add to Cart & Ordering Actions */}
            <Reveal delay={0.15}>
              <ProductDetailActions product={product} />
            </Reveal>

            {/* Guarantees / Badges */}
            <Reveal delay={0.2}>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-border/60">
                <div className="flex flex-col items-center text-center p-3 rounded-xl bg-muted/30">
                  <Truck className="h-5 w-5 text-secondary mb-1.5" />
                  <span className="text-[11px] font-medium text-foreground">হোম ডেলিভারি</span>
                  <span className="text-[10px] text-muted-foreground">সমগ্র বাংলাদেশ</span>
                </div>

                <div className="flex flex-col items-center text-center p-3 rounded-xl bg-muted/30">
                  <PackageCheck className="h-5 w-5 text-secondary mb-1.5" />
                  <span className="text-[11px] font-medium text-foreground">ক্যাশ অন ডেলিভারি</span>
                  <span className="text-[10px] text-muted-foreground">দেখে মূল্য পরিশোধ</span>
                </div>

                <div className="flex flex-col items-center text-center p-3 rounded-xl bg-muted/30">
                  <ShieldCheck className="h-5 w-5 text-secondary mb-1.5" />
                  <span className="text-[11px] font-medium text-foreground">প্রিমিয়াম কোয়ালিটি</span>
                  <span className="text-[10px] text-muted-foreground">১০০% অথেনটিক</span>
                </div>

                <div className="flex flex-col items-center text-center p-3 rounded-xl bg-muted/30">
                  <HeartHandshake className="h-5 w-5 text-secondary mb-1.5" />
                  <span className="text-[11px] font-medium text-foreground">সহজ এক্সচেঞ্জ</span>
                  <span className="text-[10px] text-muted-foreground">৭ দিনের মধ্যে</span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 border-t border-border/70 pt-12 space-y-6">
            <Reveal>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-sans text-xl sm:text-2xl font-bold text-foreground">
                    একই ক্যাটাগরির আরো কম্বো
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    {getCategoryLabel(product.category)} কালেকশন থেকে আপনার পছন্দের অন্যান্য শাড়ি কম্বো
                  </p>
                </div>

                <Link
                  href="/products"
                  className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
                >
                  সব দেখুন →
                </Link>
              </div>
            </Reveal>

            <StaggerContainer
              staggerTime={0.07}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {relatedProducts.map((relProduct) => (
                <StaggerItem key={relProduct._id}>
                  <ProductCard product={relProduct} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        )}
      </div>
      <CouponBanner/>
    </main>
  );
}
