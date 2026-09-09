"use client";

import { useState, useTransition } from "react";
import { useSession } from "next-auth/react";
import { ICoupon, ICreateCouponPayload } from "@/types/coupon";
import {
  createCoupon,
  updateCoupon,
  deleteCoupon,
  generateRandomCouponCode,
} from "@/services/coupon.service";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/lib/sweetalert";
import {
  TicketPercent,
  Plus,
  Copy,
  Check,
  Trash2,
  Search,
  RefreshCw,
  Sparkles,
  Calendar,
  Layers,
  Power,
  X,
} from "lucide-react";

interface AdminCouponsViewProps {
  initialCoupons: ICoupon[];
}

export default function AdminCouponsView({
  initialCoupons,
}: AdminCouponsViewProps) {
  const { data: session } = useSession();
  const [coupons, setCoupons] = useState<ICoupon[]>(initialCoupons);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive" | "expired">("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [couponToDelete, setCouponToDelete] = useState<ICoupon | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  // Create form state
  const [formCode, setFormCode] = useState("");
  const [formDiscountType, setFormDiscountType] = useState<"fixed" | "percentage">("fixed");
  const [formDiscountAmount, setFormDiscountAmount] = useState<number | "">("");
  const [formMinOrder, setFormMinOrder] = useState<number | "">("");
  const [formMaxDiscount, setFormMaxDiscount] = useState<number | "">("");
  const [formUsageLimit, setFormUsageLimit] = useState<number | "">("");
  const [formExpiresAt, setFormExpiresAt] = useState("");
  const [formIsActive, setFormIsActive] = useState(true);

  // Generate 6-letter uppercase alphabetic code
  const handleGenerateCode = async () => {
    try {
      const res = await generateRandomCouponCode(session?.accessToken);
      if (res.success && res.data?.code) {
        setFormCode(res.data.code);
        toast.success(`Generated code: ${res.data.code}`);
      } else {
        // Client-side fallback generator
        const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        let code = "";
        for (let i = 0; i < 6; i++) {
          code += letters.charAt(Math.floor(Math.random() * letters.length));
        }
        setFormCode(code);
        toast.success(`Generated code: ${code}`);
      }
    } catch {
      const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      let code = "";
      for (let i = 0; i < 6; i++) {
        code += letters.charAt(Math.floor(Math.random() * letters.length));
      }
      setFormCode(code);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Coupon "${code}" copied to clipboard!`);
    setTimeout(() => {
      setCopiedCode(null);
    }, 2000);
  };

  const resetForm = () => {
    setFormCode("");
    setFormDiscountType("fixed");
    setFormDiscountAmount("");
    setFormMinOrder("");
    setFormMaxDiscount("");
    setFormUsageLimit("");
    setFormExpiresAt("");
    setFormIsActive(true);
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formDiscountAmount === "" || Number(formDiscountAmount) <= 0) {
      toast.error("Please enter a valid discount amount");
      return;
    }

    if (formDiscountType === "percentage" && Number(formDiscountAmount) > 100) {
      toast.error("Percentage discount cannot exceed 100%");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload: ICreateCouponPayload = {
        code: formCode.trim() ? formCode.trim().toUpperCase() : undefined,
        discountType: formDiscountType,
        discountAmount: Number(formDiscountAmount),
        minOrderAmount: formMinOrder !== "" ? Number(formMinOrder) : 0,
        maxDiscountAmount:
          formDiscountType === "percentage" && formMaxDiscount !== ""
            ? Number(formMaxDiscount)
            : undefined,
        usageLimit: formUsageLimit !== "" ? Number(formUsageLimit) : null,
        expiresAt: formExpiresAt ? new Date(formExpiresAt).toISOString() : null,
        isActive: formIsActive,
      };

      const res = await createCoupon(payload, session?.accessToken);

      if (!res.success || !res.data) {
        toast.error(res.message || "Failed to create coupon");
        setIsSubmitting(false);
        return;
      }

      toast.success(`Coupon "${res.data.code}" created successfully!`);
      setCoupons((prev) => [res.data as ICoupon, ...prev]);
      setIsCreateModalOpen(false);
      resetForm();
    } catch {
      toast.error("Network error while creating coupon");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (coupon: ICoupon) => {
    const newStatus = !coupon.isActive;
    setTogglingId(coupon._id);

    // Optimistic update
    setCoupons((prev) =>
      prev.map((c) => (c._id === coupon._id ? { ...c, isActive: newStatus } : c))
    );

    try {
      const res = await updateCoupon(
        coupon._id,
        { isActive: newStatus },
        session?.accessToken
      );

      if (!res.success) {
        toast.error(res.message || "Failed to update coupon status");
        // Revert
        setCoupons((prev) =>
          prev.map((c) => (c._id === coupon._id ? { ...c, isActive: coupon.isActive } : c))
        );
      } else {
        toast.success(
          `Coupon "${coupon.code}" is now ${newStatus ? "Active" : "Inactive"}`
        );
      }
    } catch {
      toast.error("Server error while updating status");
      // Revert
      setCoupons((prev) =>
        prev.map((c) => (c._id === coupon._id ? { ...c, isActive: coupon.isActive } : c))
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!couponToDelete) return;
    const targetId = couponToDelete._id;
    const previousCoupons = [...coupons];

    // Optimistic removal
    setCoupons((prev) => prev.filter((c) => c._id !== targetId));
    setCouponToDelete(null);

    try {
      const res = await deleteCoupon(targetId, session?.accessToken);
      if (!res.success) {
        toast.error(res.message || "Failed to delete coupon");
        setCoupons(previousCoupons);
      } else {
        toast.success("Coupon deleted successfully");
      }
    } catch {
      toast.error("Server error: could not delete coupon");
      setCoupons(previousCoupons);
    }
  };

  const filteredCoupons = coupons.filter((coupon) => {
    const q = searchQuery.toLowerCase();
    const matchesQuery = coupon.code.toLowerCase().includes(q);

    const isExpired = coupon.expiresAt && new Date(coupon.expiresAt) < new Date();

    if (statusFilter === "active") {
      return matchesQuery && coupon.isActive && !isExpired;
    }
    if (statusFilter === "inactive") {
      return matchesQuery && !coupon.isActive;
    }
    if (statusFilter === "expired") {
      return matchesQuery && isExpired;
    }

    return matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-primary tracking-tight flex items-center gap-2.5">
            <TicketPercent className="h-7 w-7 text-secondary" />
            <span>Coupon Management</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Create custom promo codes, generate 6-letter alphabetic coupons, and assign discounts.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => startTransition(() => window.location.reload())}
            className="text-xs gap-1.5 h-9 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5 text-secondary" />
            <span>Refresh</span>
          </Button>

          <Button
            onClick={() => {
              resetForm();
              setIsCreateModalOpen(true);
            }}
            className="bg-primary hover:bg-primary/95 text-primary-foreground text-xs gap-1.5 h-9 font-semibold shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Create New Coupon</span>
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-border bg-card p-4">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase">
            Total Coupons
          </span>
          <p className="text-2xl font-bold text-foreground mt-1">
            {coupons.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <span className="text-[11px] font-semibold text-emerald-600 uppercase">
            Active
          </span>
          <p className="text-2xl font-bold text-foreground mt-1">
            {
              coupons.filter(
                (c) =>
                  c.isActive &&
                  (!c.expiresAt || new Date(c.expiresAt) >= new Date())
              ).length
            }
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase">
            Total Redeemed
          </span>
          <p className="text-2xl font-bold text-foreground mt-1">
            {coupons.reduce((sum, c) => sum + (c.usageCount || 0), 0)}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <span className="text-[11px] font-semibold text-rose-500 uppercase">
            Inactive / Expired
          </span>
          <p className="text-2xl font-bold text-foreground mt-1">
            {
              coupons.filter(
                (c) =>
                  !c.isActive ||
                  Boolean(c.expiresAt && new Date(c.expiresAt) < new Date())
              ).length
            }
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card p-3 rounded-2xl border border-border">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by coupon code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9 text-xs bg-background"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {[
            { id: "all", label: "All Coupons" },
            { id: "active", label: "Active" },
            { id: "inactive", label: "Inactive" },
            { id: "expired", label: "Expired" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id as typeof statusFilter)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === tab.id
                  ? "bg-primary text-primary-foreground shadow-2xs font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Coupons Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-2xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[180px]">Coupon Code</TableHead>
              <TableHead>Discount Value</TableHead>
              <TableHead>Min. Spend</TableHead>
              <TableHead>Usage Stats</TableHead>
              <TableHead>Expiry Date</TableHead>
              <TableHead className="w-[110px]">Status</TableHead>
              <TableHead className="text-right w-[90px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCoupons.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-12 text-muted-foreground text-xs"
                >
                  No coupons found. Click &quot;Create New Coupon&quot; to add one.
                </TableCell>
              </TableRow>
            ) : (
              filteredCoupons.map((coupon) => {
                const isExpired =
                  coupon.expiresAt && new Date(coupon.expiresAt) < new Date();
                const isToggling = togglingId === coupon._id;

                return (
                  <TableRow
                    key={coupon._id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    {/* Code & Copy Button */}
                    <TableCell className="align-middle py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm tracking-wider text-primary bg-primary/10 px-2.5 py-1 rounded-lg border border-primary/20">
                          {coupon.code}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-primary cursor-pointer"
                          title="Copy Code"
                          onClick={() => handleCopyCode(coupon.code)}
                        >
                          {copiedCode === coupon.code ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </div>
                    </TableCell>

                    {/* Discount Value */}
                    <TableCell className="align-middle py-3.5">
                      <span className="font-semibold text-xs text-foreground">
                        {coupon.discountType === "percentage"
                          ? `${coupon.discountAmount}% OFF`
                          : `৳${coupon.discountAmount} Flat Discount`}
                      </span>
                      {coupon.discountType === "percentage" &&
                        coupon.maxDiscountAmount && (
                          <span className="text-[10px] text-muted-foreground block">
                            (Up to ৳{coupon.maxDiscountAmount})
                          </span>
                        )}
                    </TableCell>

                    {/* Min Spend */}
                    <TableCell className="align-middle py-3.5">
                      <span className="text-xs text-muted-foreground">
                        {coupon.minOrderAmount && coupon.minOrderAmount > 0
                          ? `৳${coupon.minOrderAmount}`
                          : "No minimum"}
                      </span>
                    </TableCell>

                    {/* Usage Stats */}
                    <TableCell className="align-middle py-3.5">
                      <div className="text-xs">
                        <span className="font-semibold text-foreground">
                          {coupon.usageCount || 0}
                        </span>
                        <span className="text-muted-foreground">
                          {coupon.usageLimit
                            ? ` / ${coupon.usageLimit} max`
                            : " redeemed"}
                        </span>
                      </div>
                    </TableCell>

                    {/* Expiry Date */}
                    <TableCell className="align-middle py-3.5">
                      {coupon.expiresAt ? (
                        <div className="text-xs">
                          <span
                            className={
                              isExpired
                                ? "text-rose-500 font-medium flex items-center gap-1"
                                : "text-muted-foreground"
                            }
                          >
                            {new Date(coupon.expiresAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              }
                            )}
                          </span>
                          {isExpired && (
                            <span className="text-[10px] text-rose-500 block font-semibold">
                              Expired
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Never expires
                        </span>
                      )}
                    </TableCell>

                    {/* Status Toggle */}
                    <TableCell className="align-middle py-3.5">
                      <button
                        onClick={() => handleToggleStatus(coupon)}
                        disabled={isToggling}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer border ${
                          coupon.isActive && !isExpired
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/20"
                            : "bg-muted text-muted-foreground border-border hover:bg-muted/80"
                        }`}
                        title="Click to toggle status"
                      >
                        <Power className="h-3 w-3" />
                        <span>
                          {coupon.isActive && !isExpired ? "Active" : "Inactive"}
                        </span>
                      </button>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right align-middle py-3.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                        title="Delete Coupon"
                        onClick={() => setCouponToDelete(coupon)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create Coupon Modal */}
      {isCreateModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div
            className="bg-card border border-border rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-xl space-y-5 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <TicketPercent className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-foreground">
                    Create New Coupon
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Define discount value and redemption rules
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="h-8 w-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateCoupon} className="space-y-4 text-xs">
              {/* Coupon Code Input & Generator */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-foreground">
                    Coupon Code <span className="text-destructive">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateCode}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-secondary hover:underline cursor-pointer"
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>Auto-generate 6-letter code</span>
                  </button>
                </div>
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="e.g. SUMMER50 or leave blank to auto-generate"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value.toUpperCase())}
                    className="h-10 font-mono uppercase tracking-wider text-xs pr-10"
                  />
                  {formCode && (
                    <button
                      type="button"
                      onClick={() => setFormCode("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground">
                  Custom codes have no character limit. Letters, digits, and hyphens supported.
                </p>
              </div>

              {/* Discount Type & Amount Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Discount Type */}
                <div className="space-y-1.5">
                  <label className="font-semibold text-foreground">
                    Discount Type
                  </label>
                  <select
                    value={formDiscountType}
                    onChange={(e) =>
                      setFormDiscountType(
                        e.target.value as "fixed" | "percentage"
                      )
                    }
                    className="w-full h-10 rounded-xl border border-border bg-background px-3 text-xs text-foreground cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="fixed">Fixed Amount (৳ BDT)</option>
                    <option value="percentage">Percentage (% OFF)</option>
                  </select>
                </div>

                {/* Discount Amount */}
                <div className="space-y-1.5">
                  <label className="font-semibold text-foreground">
                    Discount Amount ({formDiscountType === "fixed" ? "৳ BDT" : "%"}){" "}
                    <span className="text-destructive">*</span>
                  </label>
                  <Input
                    type="number"
                    required
                    min={1}
                    max={formDiscountType === "percentage" ? 100 : undefined}
                    placeholder={formDiscountType === "fixed" ? "e.g. 200" : "e.g. 15"}
                    value={formDiscountAmount}
                    onChange={(e) =>
                      setFormDiscountAmount(
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                    className="h-10 text-xs"
                  />
                </div>
              </div>

              {/* Optional Percentage Max Cap */}
              {formDiscountType === "percentage" && (
                <div className="space-y-1.5">
                  <label className="font-semibold text-foreground">
                    Maximum Discount Cap (৳ BDT) (Optional)
                  </label>
                  <Input
                    type="number"
                    min={0}
                    placeholder="e.g. 500 (leave empty for unlimited)"
                    value={formMaxDiscount}
                    onChange={(e) =>
                      setFormMaxDiscount(
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                    className="h-10 text-xs"
                  />
                </div>
              )}

              {/* Min Spend & Max Usage Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Min Order Spend */}
                <div className="space-y-1.5">
                  <label className="font-semibold text-foreground flex items-center gap-1">
                    <Layers className="h-3.5 w-3.5 text-secondary" />
                    <span>Min Order Spend (৳)</span>
                  </label>
                  <Input
                    type="number"
                    min={0}
                    placeholder="0 = No minimum"
                    value={formMinOrder}
                    onChange={(e) =>
                      setFormMinOrder(
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                    className="h-10 text-xs"
                  />
                </div>

                {/* Usage Limit */}
                <div className="space-y-1.5">
                  <label className="font-semibold text-foreground">
                    Usage Limit (Optional)
                  </label>
                  <Input
                    type="number"
                    min={1}
                    placeholder="Unlimited if blank"
                    value={formUsageLimit}
                    onChange={(e) =>
                      setFormUsageLimit(
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                    className="h-10 text-xs"
                  />
                </div>
              </div>

              {/* Expiration Date */}
              <div className="space-y-1.5">
                <label className="font-semibold text-foreground flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-secondary" />
                  <span>Expiration Date (Optional)</span>
                </label>
                <Input
                  type="date"
                  value={formExpiresAt}
                  onChange={(e) => setFormExpiresAt(e.target.value)}
                  className="h-10 text-xs"
                />
              </div>

              {/* Active Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/70">
                <div>
                  <span className="font-semibold text-foreground block text-xs">
                    Enable Coupon Immediately
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    Inactive coupons cannot be redeemed by customers
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="h-4 w-4 rounded text-primary focus:ring-primary/30 cursor-pointer"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  size="sm"
                  className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold cursor-pointer"
                >
                  {isSubmitting ? "Creating..." : "Create Coupon"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog
        open={Boolean(couponToDelete)}
        onOpenChange={(open) => !open && setCouponToDelete(null)}
      >
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-destructive flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              <span>Delete Coupon?</span>
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm text-muted-foreground">
              Are you sure you want to delete coupon{" "}
              <strong>&quot;{couponToDelete?.code}&quot;</strong>? This coupon will
              immediately stop working for all customers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground cursor-pointer"
            >
              Delete Coupon
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
