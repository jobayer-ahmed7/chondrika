"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { IOrderData } from "@/types/order";
import { updateOrderStatus, deleteOrder } from "@/services/order.service";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Search,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  Trash2,
  Eye,
  RefreshCw,
  Phone,
  MapPin,
  ReceiptText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/lib/sweetalert";
import { useSession } from "next-auth/react";

interface AdminOrdersViewProps {
  initialOrders: IOrderData[];
}

const statusConfig: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }>; color: string }
> = {
  pending: {
    label: "Pending",
    icon: Clock,
    color: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  },
  shipped: {
    label: "Shipped (In Courier)",
    icon: Truck,
    color: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  },
  delivered: {
    label: "Delivered",
    icon: CheckCircle2,
    color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    color: "bg-rose-500/10 text-rose-600 border-rose-500/20",
  },
};

export default function AdminOrdersView({ initialOrders }: AdminOrdersViewProps) {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<IOrderData[]>(initialOrders);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<IOrderData | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<IOrderData | null>(null);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  // Counts for status pills
  const counts = {
    all: orders.length,
    pending: orders.filter((o) => o.deliveryStatus === "pending").length,
    shipped: orders.filter((o) => o.deliveryStatus === "shipped").length,
    delivered: orders.filter((o) => o.deliveryStatus === "delivered").length,
    cancelled: orders.filter((o) => o.deliveryStatus === "cancelled").length,
  };

  const filteredOrders = orders.filter((order) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      order.orderId.toLowerCase().includes(q) ||
      order.customer.name.toLowerCase().includes(q) ||
      order.customer.phone.includes(q) ||
      order.customer.zila.toLowerCase().includes(q);

    const matchesStatus =
      statusFilter === "all" || order.deliveryStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    const previousOrders = [...orders];
    setIsUpdating(orderId);

    // Optimistic update
    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId ? { ...o, deliveryStatus: newStatus as IOrderData["deliveryStatus"] } : o
      )
    );

    try {
      const res = await updateOrderStatus(
        orderId,
        newStatus,
        undefined,
        session?.accessToken
      );

      if (!res.success) {
        toast.error(res.message || "Failed to update status");
        setOrders(previousOrders);
      } else {
        toast.success(`Order #${orderId} status updated to ${newStatus}`);
      }
    } catch {
      toast.error("Server error: Failed to update status");
      setOrders(previousOrders);
    } finally {
      setIsUpdating(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!orderToDelete) return;
    const targetOrderId = orderToDelete.orderId;
    const previousOrders = [...orders];

    // Optimistic removal
    setOrders((prev) => prev.filter((o) => o.orderId !== targetOrderId));
    setOrderToDelete(null);

    try {
      const res = await deleteOrder(targetOrderId, session?.accessToken);
      if (!res.success) {
        toast.error(res.message || "Failed to delete order");
        setOrders(previousOrders);
      } else {
        toast.success(`Order #${targetOrderId} deleted successfully`);
      }
    } catch {
      toast.error("Server error: Could not delete order");
      setOrders(previousOrders);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-primary tracking-tight">
            Order Management
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Monitor customer orders, track fulfillment stages, and update shipping records.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => startTransition(() => window.location.reload())}
            className="text-xs gap-1.5 h-9 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5 text-secondary" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-card p-3.5 rounded-2xl border border-border">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by Order ID, customer name, phone, or district..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9.5 text-xs bg-background"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          {[
            { id: "all", label: "All", count: counts.all },
            { id: "pending", label: "Pending", count: counts.pending },
            { id: "shipped", label: "Shipped", count: counts.shipped },
            { id: "delivered", label: "Delivered", count: counts.delivered },
            { id: "cancelled", label: "Cancelled", count: counts.cancelled },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-primary text-primary-foreground shadow-2xs font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  statusFilter === tab.id
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-2xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[140px]">Order ID</TableHead>
              <TableHead>Customer & Address</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total Bill</TableHead>
              <TableHead className="w-[190px]">Shipping Status</TableHead>
              <TableHead className="text-right w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground text-xs">
                  No orders found
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order) => {
                const cfg = statusConfig[order.deliveryStatus] || statusConfig.pending;
                const totalItemsCount = order.items.reduce(
                  (sum, item) => sum + item.quantity,
                  0
                );
                const isItemUpdating = isUpdating === order.orderId;

                return (
                  <TableRow key={order._id || order.orderId} className="hover:bg-muted/30">
                    {/* Order ID & Date */}
                    <TableCell className="align-top py-3.5">
                      <span className="font-mono font-bold text-xs text-primary block">
                        #{order.orderId}
                      </span>
                      <span className="text-[11px] text-muted-foreground mt-0.5 block">
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </TableCell>

                    {/* Customer Info */}
                    <TableCell className="align-top py-3.5">
                      <p className="font-semibold text-xs text-foreground">
                        {order.customer.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Phone className="h-3 w-3 text-secondary" />
                        <span className="font-mono">{order.customer.phone}</span>
                      </p>
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5 line-clamp-1">
                        <MapPin className="h-3 w-3 text-secondary shrink-0" />
                        <span>{order.customer.address}, {order.customer.zila}</span>
                      </p>
                    </TableCell>

                    {/* Items Preview */}
                    <TableCell className="align-top py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-2 overflow-hidden">
                          {order.items.slice(0, 3).map((item, idx) => {
                            const imgSrc =
                              item.image ||
                              (typeof item.product === "object" && item.product?.mainImage) ||
                              "";
                            return imgSrc ? (
                              <div
                                key={idx}
                                className="inline-block h-8 w-8 rounded-lg overflow-hidden ring-2 ring-background bg-muted shrink-0 relative"
                              >
                                <Image
                                  src={imgSrc}
                                  alt={item.name || "Saree"}
                                  fill
                                  sizes="32px"
                                  className="object-cover"
                                />
                              </div>
                            ) : null;
                          })}
                        </div>
                        <span className="text-xs text-muted-foreground font-medium">
                          {totalItemsCount} {totalItemsCount === 1 ? "item" : "items"}
                        </span>
                      </div>
                    </TableCell>

                    {/* Total Amount */}
                    <TableCell className="align-top py-3.5">
                      <span className="font-sans font-bold text-sm text-foreground block">
                        ৳{order.total.toLocaleString("en-US")}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {order.paymentMethod} (Cash on Delivery)
                      </span>
                    </TableCell>

                    {/* Shipping Status Dropdown */}
                    <TableCell className="align-top py-3.5">
                      <div className="space-y-1.5">
                        <select
                          value={order.deliveryStatus}
                          disabled={isItemUpdating}
                          onChange={(e) =>
                            handleStatusChange(order.orderId, e.target.value)
                          }
                          className={`w-full text-xs font-semibold rounded-xl border px-2.5 py-1.5 transition-colors cursor-pointer bg-background ${cfg.color}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="shipped">Shipped (In Courier)</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>

                        {isItemUpdating && (
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1 animate-pulse">
                            <RefreshCw className="h-3 w-3 animate-spin" />
                            <span>Updating...</span>
                          </span>
                        )}
                      </div>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right align-top py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary cursor-pointer"
                          title="View Details"
                          onClick={() => setSelectedOrder(order)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                          title="Delete Order"
                          onClick={() => setOrderToDelete(order)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog
        open={Boolean(orderToDelete)}
        onOpenChange={(open) => !open && setOrderToDelete(null)}
      >
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-destructive flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              <span>Delete Order?</span>
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm text-muted-foreground">
              Are you sure you want to delete order <strong>#{orderToDelete?.orderId}</strong>? This will permanently remove the record from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground cursor-pointer"
            >
              Yes, Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Order Details Modal / Dialog */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-card border border-border rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-border/70 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                  <ReceiptText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-mono font-bold text-lg text-primary">
                    #{selectedOrder.orderId}
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    Date: {new Date(selectedOrder.createdAt).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Customer & Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-muted/30 border border-border/60 space-y-1.5">
                <span className="font-bold text-foreground text-xs block">
                  Customer Information
                </span>
                <p className="font-semibold text-primary">{selectedOrder.customer.name}</p>
                <p className="font-mono text-muted-foreground flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-secondary" />
                  <span>{selectedOrder.customer.phone}</span>
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-muted/30 border border-border/60 space-y-1.5">
                <span className="font-bold text-foreground text-xs block">
                  Delivery Address
                </span>
                <p className="text-muted-foreground leading-relaxed flex items-start gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-secondary shrink-0 mt-0.5" />
                  <span>
                    {selectedOrder.customer.address}, {selectedOrder.customer.thana},{" "}
                    {selectedOrder.customer.zila}
                  </span>
                </p>
              </div>
            </div>

            {/* Items List */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Ordered Items
              </h4>
              <div className="divide-y divide-border/60 rounded-2xl border border-border bg-card overflow-hidden">
                {selectedOrder.items.map((item, idx) => {
                  const img =
                    item.image ||
                    (typeof item.product === "object" && item.product?.mainImage) ||
                    "";
                  return (
                    <div key={idx} className="p-3 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3">
                        {img && (
                          <div className="relative w-12 h-14 rounded-lg overflow-hidden bg-muted shrink-0 border border-border">
                            <Image src={img} alt="Product" fill sizes="48px" className="object-cover" />
                          </div>
                        )}
                        <div>
                          <span className="font-semibold text-foreground block">
                            {item.name || (typeof item.product === "object" && item.product?.name) || "Saree"}
                          </span>
                          <span className="text-muted-foreground text-[11px]">
                            {item.quantity} × ৳{item.price.toLocaleString("en-US")}
                          </span>
                        </div>
                      </div>
                      <span className="font-bold text-foreground">
                        ৳{(item.price * item.quantity).toLocaleString("en-US")}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="p-4 rounded-2xl bg-muted/20 border border-border text-xs space-y-2">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal:</span>
                <span>৳{selectedOrder.subtotal.toLocaleString("en-US")}</span>
              </div>
              {Boolean(selectedOrder.discountAmount && selectedOrder.discountAmount > 0) && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>
                    Coupon Discount {selectedOrder.couponCode ? `(${selectedOrder.couponCode})` : ""}:
                  </span>
                  <span>-৳{(selectedOrder.discountAmount || 0).toLocaleString("en-US")}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery Charge:</span>
                <span>৳{selectedOrder.deliveryCharge.toLocaleString("en-US")}</span>
              </div>
              <div className="border-t border-border/80 pt-2 flex justify-between font-bold text-sm text-foreground">
                <span>Total Amount:</span>
                <span className="text-primary font-sans">
                  ৳{selectedOrder.total.toLocaleString("en-US")}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedOrder(null)}
                className="cursor-pointer"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
