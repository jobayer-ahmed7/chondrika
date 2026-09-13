"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  PlusCircle,
  ExternalLink,
  ShieldCheck,
  TicketPercent,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import AnimatedBrandLogo from "@/components/shared/AnimatedBrandLogo";

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

const navItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    title: "Orders",
    href: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    title: "All Products",
    href: "/admin/all-product",
    icon: Package,
  },
  {
    title: "Add Product",
    href: "/admin/add-product",
    icon: PlusCircle,
  },
  {
    title: "Coupons",
    href: "/admin/coupons",
    icon: TicketPercent,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" className="border-r border-border/80 bg-card">
      <SidebarHeader className="p-4 border-b border-border/60">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <AnimatedBrandLogo />
        </div>
        <div className="flex items-center gap-1.5 mt-1 px-1">
          <ShieldCheck className="h-3.5 w-3.5 text-secondary" />
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            Admin Panel
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

                const Icon = item.icon;

                return (
                  <SidebarMenuItem key={item.href}>
                      <Link href={item.href} prefetch={true} className="flex items-center gap-3">
                    <SidebarMenuButton asChild isActive={isActive}>
                        <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-primary-foreground" : "text-muted-foreground"}`} />
                        <span className="truncate">{item.title}</span>
                    </SidebarMenuButton>
                      </Link>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3 border-t border-border/60">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link
                href="/"
                target="_blank"
                className="flex items-center gap-3 text-muted-foreground hover:text-foreground"
              >
                <ExternalLink className="h-4 w-4 shrink-0 text-secondary" />
                <span className="truncate">View Storefront</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
