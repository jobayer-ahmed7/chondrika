import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import { fetchAllAdminOrders } from "@/services/order.service";
import { fetchAllProducts } from "@/services/product.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Banknote,
  ShoppingBag,
  Package,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  PlusCircle,
  ArrowRight,
  AlertTriangle,
  ExternalLink,
  Sparkles,
} from "lucide-react";

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);

  const [ordersRes, products] = await Promise.all([
    fetchAllAdminOrders(session?.accessToken),
    fetchAllProducts(),
  ]);

  const orders = ordersRes?.data || [];

  // Metrics Calculations
  const totalRevenue = orders
    .filter((o) => o.deliveryStatus !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.deliveryStatus === "pending").length;
  const shippedOrders = orders.filter((o) => o.deliveryStatus === "shipped").length;
  const deliveredOrders = orders.filter((o) => o.deliveryStatus === "delivered").length;
  const cancelledOrders = orders.filter((o) => o.deliveryStatus === "cancelled").length;

  const totalProducts = products.length;
  const inStockProducts = products.filter((p) => p.isAvailable && p.stock > 0).length;
  const lowStockProducts = products.filter((p) => p.stock <= 3);

  const recentOrders = orders.slice(0, 5);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "delivered":
        return (
          <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[10px] gap-1">
            <CheckCircle2 className="h-3 w-3" />
            <span>Delivered</span>
          </Badge>
        );
      case "shipped":
        return (
          <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20 text-[10px] gap-1">
            <Truck className="h-3 w-3" />
            <span>Shipped</span>
          </Badge>
        );
      case "cancelled":
        return (
          <Badge className="bg-rose-500/10 text-rose-600 border-rose-500/20 text-[10px] gap-1">
            <XCircle className="h-3 w-3" />
            <span>Cancelled</span>
          </Badge>
        );
      case "pending":
      default:
        return (
          <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-[10px] gap-1">
            <Clock className="h-3 w-3" />
            <span>Pending</span>
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-6 rounded-3xl border border-border shadow-2xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-secondary flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5" />
              Welcome, {session?.user?.name || "Admin"}
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-primary tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Overall summary of today&apos;s sales, active orders, and inventory status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/add-product">
            <Button className="bg-primary hover:bg-primary/95 text-primary-foreground text-xs gap-1.5 h-10 rounded-xl cursor-pointer shadow-xs">
              <PlusCircle className="h-4 w-4" />
              <span>Add Product</span>
            </Button>
          </Link>
          <Link href="/admin/orders">
            <Button variant="outline" className="text-xs gap-1.5 h-10 rounded-xl cursor-pointer">
              <ShoppingBag className="h-4 w-4 text-secondary" />
              <span>All Orders</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Total Revenue */}
        <Card className="rounded-2xl border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Total Revenue
            </CardTitle>
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <Banknote className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="font-sans text-2xl font-extrabold text-foreground">
              ৳{totalRevenue.toLocaleString("en-US")}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Total value of completed & active orders
            </p>
          </CardContent>
        </Card>

        {/* Total Orders */}
        <Card className="rounded-2xl border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Total Orders
            </CardTitle>
            <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <ShoppingBag className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="font-sans text-2xl font-extrabold text-foreground">
              {totalOrders}
            </div>
            <div className="flex items-center gap-2 mt-1 text-[11px]">
              <span className="text-amber-600 font-semibold">
                {pendingOrders} Pending
              </span>
              <span>•</span>
              <span className="text-blue-600 font-medium">
                {shippedOrders} Shipped
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Total Products */}
        <Card className="rounded-2xl border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Total Products
            </CardTitle>
            <div className="h-9 w-9 rounded-xl bg-secondary/20 text-secondary-foreground flex items-center justify-center">
              <Package className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="font-sans text-2xl font-extrabold text-foreground">
              {totalProducts}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {inStockProducts} in stock & available
            </p>
          </CardContent>
        </Card>

        {/* Delivered Success Rate */}
        <Card className="rounded-2xl border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Delivered Orders
            </CardTitle>
            <div className="h-9 w-9 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="font-sans text-2xl font-extrabold text-foreground">
              {deliveredOrders}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {cancelledOrders > 0
                ? `${cancelledOrders} cancelled orders`
                : "No cancelled orders"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Recent Orders (8 cols) & Stock Alerts (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Recent Orders */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-foreground flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-secondary" />
              <span>Recent Orders</span>
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <span>View All Orders</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-2xs">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-xs text-muted-foreground">
                      No recent orders found
                    </TableCell>
                  </TableRow>
                ) : (
                  recentOrders.map((order) => (
                    <TableRow key={order._id || order.orderId} className="hover:bg-muted/30">
                      <TableCell className="py-3">
                        <Link
                          href="/admin/orders"
                          className="font-mono font-bold text-xs text-primary hover:underline"
                        >
                          #{order.orderId}
                        </Link>
                        <span className="text-[10px] text-muted-foreground block">
                          {new Date(order.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </TableCell>
                      <TableCell className="py-3">
                        <span className="text-xs font-medium text-foreground block">
                          {order.customer.name}
                        </span>
                        <span className="text-[11px] text-muted-foreground font-mono">
                          {order.customer.phone}
                        </span>
                      </TableCell>
                      <TableCell className="py-3 font-sans font-bold text-xs text-foreground">
                        ৳{order.total.toLocaleString("en-US")}
                      </TableCell>
                      <TableCell className="py-3">
                        {getStatusBadge(order.deliveryStatus)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Right Column: Inventory Alerts & Quick Shortcuts */}
        <div className="lg:col-span-4 space-y-6">
          {/* Inventory Alert Card */}
          <Card className="rounded-2xl border-border bg-card">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-sm font-bold text-foreground flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <span>Low Stock Alerts</span>
                </span>
                <Badge variant="outline" className="text-[10px]">
                  {lowStockProducts.length} items
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-3 space-y-3">
              {lowStockProducts.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">
                  All products have sufficient stock!
                </p>
              ) : (
                <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                  {lowStockProducts.map((prod) => (
                    <div
                      key={prod._id}
                      className="p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/20 flex items-center justify-between text-xs"
                    >
                      <div className="min-w-0 pr-2">
                        <span className="font-medium text-foreground block truncate">
                          {prod.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {prod.colorName}
                        </span>
                      </div>
                      <Badge className="bg-amber-500/15 text-amber-700 border-amber-500/30 text-[10px] shrink-0">
                        {prod.stock} left
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions Shortcuts */}
          <Card className="rounded-2xl border-border bg-card">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-sm font-bold text-foreground">
                Quick Shortcuts
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-3 space-y-2">
              <Link
                href="/admin/add-product"
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-muted/50 border border-border/50 text-xs font-medium text-foreground transition-colors"
              >
                <span className="flex items-center gap-2">
                  <PlusCircle className="h-4 w-4 text-secondary" />
                  <span>Add New Product Combo</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </Link>

              <Link
                href="/admin/orders"
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-muted/50 border border-border/50 text-xs font-medium text-foreground transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-blue-500" />
                  <span>Shipping & Delivery Updates</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </Link>

              <Link
                href="/admin/all-product"
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-muted/50 border border-border/50 text-xs font-medium text-foreground transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-purple-500" />
                  <span>Product Catalog & Pricing</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </Link>

              <Link
                href="/"
                target="_blank"
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-muted/50 border border-border/50 text-xs font-medium text-foreground transition-colors"
              >
                <span className="flex items-center gap-2">
                  <ExternalLink className="h-4 w-4 text-secondary" />
                  <span>Visit Live Storefront</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}