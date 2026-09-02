import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import AdminSidebar from "./AdminSidebar";
import LogoutButton from "../customer/LogoutButton";
import { Shield } from "lucide-react";

interface AdminLayoutProps {
  children: ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const session = await getServerSession(authOptions);

  // 1. Unauthenticated users redirected to login
  if (!session?.user) {
    redirect("/login?callbackUrl=/admin");
  }

  // 2. Role check: strictly for 'admin' role
  if (session.user.role && session.user.role !== "admin") {
    redirect("/customer/orders");
  }

  const adminName = session.user.name || "অ্যাডমিন";
  const adminEmail = session.user.email || "";

  return (
    <SidebarProvider defaultOpen={true}>
      <AdminSidebar />
      <SidebarInset className="min-h-screen flex flex-col bg-muted/20">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/80 bg-background/95 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <SidebarTrigger />
            <div className="h-4 w-px bg-border hidden sm:block" />
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-sm sm:text-base font-bold text-primary">
                চন্দ্রিকা
              </span>
              <span className="rounded-md bg-secondary/20 px-1.5 py-0.5 text-[10px] font-bold text-secondary-foreground flex items-center gap-1">
                <Shield className="h-3 w-3 text-secondary" />
                অ্যাডমিন
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-semibold text-foreground">
                {adminName}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {adminEmail}
              </span>
            </div>

            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              {adminName.charAt(0).toUpperCase()}
            </div>

            <LogoutButton />
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </div>

        {/* Admin Footer */}
        <footer className="border-t border-border/60 py-4 px-6 text-center text-xs text-muted-foreground bg-background">
          <p>© {new Date().getFullYear()} চন্দ্রিকা অ্যাডমিন ম্যানেজমেন্ট পোর্টাল।</p>
        </footer>
      </SidebarInset>
    </SidebarProvider>
  );
}
