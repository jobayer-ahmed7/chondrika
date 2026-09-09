import { Metadata } from "next";
import Link from "next/link";
import { fetchAllProducts } from "@/services/product.service";
import ProductsCatalog from "@/components/products/ProductsCatalog";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Sparkles } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import CouponBanner from "@/components/shared/CouponBanner";

export const metadata: Metadata = {
  title: "সকল কম্বো কালেকশন | Chondrika",
  description:
    "চন্দ্রিকার ঐতিহ্যবাহী কাতান ও হাফ সিল্ক শাড়ির এক্সক্লুসিভ কম্বো কালেকশন। পছন্দ করুন আপনার সেরা শাড়ি কম্বো।",
};

export const revalidate = 60; // ISR revalidation every 60 seconds
export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function AllProductsPage({ searchParams }: PageProps) {
  const { category } = await searchParams;
  const products = await fetchAllProducts();


  return (
    <main className="min-h-screen bg-background pb-16">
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
                <BreadcrumbPage className="font-medium">সকল কম্বো</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>
      {/* Hero Header Section */}
      <section className="relative border-b border-border/70 bg-linear-to-b from-primary/5 via-secondary/5 to-background pt-12 pb-10">
        <Reveal>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-4xl">
            {/* Section Tag */}
            <div className="inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary/10 px-3.5 py-1 text-xs font-medium text-secondary mb-4">
              <Sparkles className="h-3.5 w-3.5 text-secondary" />
              <span className="tracking-wider uppercase">এক্সক্লুসিভ কালেকশন</span>
            </div>

            <h1 className="font-sans text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-4">
              আমাদের সকল শাড়ি কম্বো
            </h1>

            <p className="font-sans text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              ঐতিহ্যবাহী বুনন আর আধুনিক রুচির অনন্য সমন্বয়ে প্রস্তুত চন্দ্রিকার বিশেষ কাতান ও হাফ সিল্ক শাড়ি কম্বো। প্রতিটি কম্বোতে থাকছে ম্যাচিং ব্লাউজ পিস ও আকর্ষণীয় উপহার।
            </p>
          </div>
        </Reveal>
      </section>

      {/* Catalog & Filter Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <ProductsCatalog initialProducts={products} initialCategory={category} />
      </section>
      <CouponBanner/>
    </main>

  );
}
