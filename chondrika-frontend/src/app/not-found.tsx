import Link from "next/link";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import { ArrowLeft, Home, Package, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function NotFound() {
  const session = await getServerSession(authOptions);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar session={session} />

      <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-lg text-center">
          {/* Section badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary/10 px-3.5 py-1 text-xs font-medium text-secondary mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            <span className="tracking-wider uppercase">৪০৪ এরর</span>
          </div>

          {/* Large Stylized 404 in Bengali digits */}
          <div className="relative mb-6 select-none">
            <h1 className="font-sans text-8xl sm:text-9xl font-extrabold tracking-tighter text-primary/15 dark:text-primary/25">
              ৪০৪
            </h1>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-serif text-2xl sm:text-3xl font-bold text-foreground">
                পৃষ্ঠাটি পাওয়া যায়নি
              </span>
            </div>
          </div>

          {/* Subtitle */}
          <p className="font-sans text-sm sm:text-base text-muted-foreground leading-relaxed mb-8">
            দুঃখিত! আপনি যে পৃষ্ঠাটি খুঁজছেন সেটি সরানো হয়েছে, নাম পরিবর্তিত হয়েছে অথবা এর লিংকটি সঠিক নয়।
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              asChild
              className="w-full sm:w-auto h-11 px-6 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-sans text-sm font-medium shadow-md transition-all cursor-pointer"
            >
              <Link href="/" className="inline-flex items-center justify-center gap-2">
                <Home className="h-4 w-4 text-secondary" />
                হোম পেজে ফিরে যান
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              className="w-full sm:w-auto h-11 px-6 rounded-xl border-border bg-card hover:bg-muted font-sans text-sm font-medium transition-all cursor-pointer"
            >
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2"
              >
                <Package className="h-4 w-4 text-secondary" />
                সকল কম্বো কালেকশন
              </Link>
            </Button>
          </div>

          {/* Quick Support Link */}
          <div className="mt-12 pt-6 border-t border-border/60 text-xs text-muted-foreground">
            <span>সাহায্য প্রয়োজন? </span>
            <Link
              href="/#contact"
              className="font-medium text-secondary hover:underline inline-flex items-center gap-1"
            >
              আমাদের সাথে যোগাযোগ করুন
              <ArrowLeft className="h-3 w-3 rotate-180" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
