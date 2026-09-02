import { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import { ArrowLeft } from "lucide-react";
import LogoutButton from "./LogoutButton";
import AnimatedBrandLogo from "@/components/shared/AnimatedBrandLogo";

interface CustomerLayoutProps {
  children: ReactNode;
}

export default async function CustomerLayout({ children }: CustomerLayoutProps) {
  const session = await getServerSession(authOptions);

  // 1. Unauthenticated users are redirected to login with callbackUrl
  if (!session?.user) {
    redirect("/login?callbackUrl=/customer/orders");
  }

  // 2. Role-based check: strictly for 'customer' role (admins redirected to /admin)
  if (session.user.role && session.user.role !== "customer") {
    redirect("/admin");
  }

  const customerName = session.user.name || "গ্রাহক";
  const customerEmail = session.user.email || "";

  return (
    <div className="min-h-screen bg-muted/20 text-foreground flex flex-col">
      {/* Top Customer Dashboard Header */}
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>মূল ওয়েবসাইটে ফিরে যান</span>
            </Link>
            <span className="text-border hidden sm:inline">|</span>
            <AnimatedBrandLogo/>
          </div>

          {/* User profile info & Logout */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-semibold text-foreground">
                {customerName}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {customerEmail}
              </span>
            </div>

            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-xs border border-primary/20">
              {customerName.charAt(0).toUpperCase()}
            </div>

            <LogoutButton />
          </div>
        </div>
      </header>


      {/* Main Page Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground bg-background">
        <p>© {new Date().getFullYear()} চন্দ্রিকা (Chondrika) – সর্বস্বত্ব সংরক্ষিত।</p>
      </footer>
    </div>
  );
}
