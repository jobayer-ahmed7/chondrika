import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchAllProducts, fetchProductById } from "@/services/product.service";
import ProductGallery from "@/components/products/ProductGallery";
import ProductCard from "@/components/products/ProductCard";
import { formatPriceBDT, getCategoryLabel, toBengaliNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { WHATSAPP_Link, FB_PAGE_Link } from "@/constants/links";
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
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
  ExternalLink,
  ArrowLeft,
} from "lucide-react";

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
      `চন্দ্রীকার ঐতিহ্যবাহী প্রিমিয়াম ${product.name} শাড়ি কম্বো কালেকশন।`,
    openGraph: {
      title: `${product.name} - ${formatPriceBDT(product.price)}`,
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

  const orderMessage = encodeURIComponent(
    `হ্যালো! আমি চন্দ্রীকা থেকে "${product.name}" (মূল্য: ${formatPriceBDT(
      product.price
    )}) কম্বোটি অর্ডার করতে চাই। স্টক বা ডেলিভারি প্রক্রিয়া সম্পর্কে বিস্তারিত জানাবেন দয়া করে।`
  );

  const whatsappUrl = `${WHATSAPP_Link}?text=${orderMessage}`;

  return (
    <main className="min-h-screen  pb-20">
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
        <div className="mb-6">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            সব কম্বোতে ফিরে যান
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <ProductGallery
              name={product.name}
              images={product.images}
              mainImage={product.mainImage}
            />
          </div>

          {/* Right Column: Details & Ordering */}
          <div className="lg:col-span-6 space-y-6">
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
                {product.isAvailable && product.stock > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
                    স্টকে আছে ({toBengaliNumber(product.stock)} টি অবশিষ্ট)
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-destructive/15 px-3 py-1 text-xs font-medium text-destructive">
                    স্টক শেষ
                  </span>
                )}
              </div>

              <h1 className="font-sans text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground leading-snug">
                {product.name}
              </h1>

              {/* Price Banner */}
              <div className="flex items-baseline gap-3 rounded-2xl bg-secondary/10 border border-secondary/20 p-4">
                <span className="font-sans text-3xl sm:text-4xl font-extrabold text-foreground">
                  {formatPriceBDT(product.price)}
                </span>
                <span className="text-xs text-muted-foreground">
                  (ভ্যাট অন্তর্ভুক্ত / ক্যাশ অন ডেলিভারি প্রযোজ্য)
                </span>
              </div>
            </div>

            {/* Combo Included Items Box */}
            {product.comboIncludes && product.comboIncludes.length > 0 && (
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
            )}

            {/* Description */}
            {product.description && (
              <div className="space-y-2.5">
                <h3 className="font-sans text-base font-semibold text-foreground">
                  কম্বোর বিস্তারিত বিবরণ
                </h3>
                <div className="rounded-2xl border border-border/70 bg-card p-5 text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                  {product.description}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3.5 pt-2">
              <h3 className="font-sans text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                সহজে অর্ডার সম্পন্ন করুন
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 rounded-2xl bg-emerald-600 px-5 py-4 text-sm font-semibold text-white shadow-md transition-all hover:bg-emerald-700 hover:shadow-lg"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>হোয়াটসঅ্যাপে অর্ডার করুন</span>
                </a>

                <a
                  href={FB_PAGE_Link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 rounded-2xl bg-primary px-5 py-4 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg"
                >
                  <ExternalLink className="h-5 w-5 text-secondary" />
                  <span>ফেসবুকে মেসেজ দিন</span>
                </a>
              </div>
            </div>

            {/* Guarantees / Badges */}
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
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 border-t border-border/70 pt-12 space-y-6">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedProducts.map((relProduct) => (
                <ProductCard key={relProduct._id} product={relProduct} />
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
