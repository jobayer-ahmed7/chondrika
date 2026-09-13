"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { IProduct } from "@/types/product";
import { deleteProduct, updateProduct } from "@/services/product.service";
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
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Sparkles,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/lib/sweetalert";
import { useSession } from "next-auth/react";
import EditProductDialog from "./EditProductDialog";

interface AdminProductsViewProps {
  initialProducts: IProduct[];
}

export default function AdminProductsView({
  initialProducts,
}: AdminProductsViewProps) {
  const { data: session } = useSession();
  const [products, setProducts] = useState<IProduct[]>(initialProducts);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [productToDelete, setProductToDelete] = useState<IProduct | null>(null);
  const [productToEdit, setProductToEdit] = useState<IProduct | null>(null);

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      p.name.toLowerCase().includes(q) ||
      (p.colorName && p.colorName.toLowerCase().includes(q));

    const matchesCategory =
      categoryFilter === "all" || p.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const handleToggleAvailability = async (productId: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    const previous = [...products];

    setProducts((prev) =>
      prev.map((p) => (p._id === productId ? { ...p, isAvailable: newStatus } : p))
    );

    try {
      const res = await updateProduct(
        productId,
        { isAvailable: newStatus },
        session?.accessToken
      );
      if (!res.success) {
        toast.error("Failed to update availability status");
        setProducts(previous);
      } else {
        toast.success(newStatus ? "Product marked as Available" : "Product marked as Out of Stock");
      }
    } catch {
      toast.error("Server error while updating availability");
      setProducts(previous);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;
    const targetId = productToDelete._id;
    const previous = [...products];

    setProducts((prev) => prev.filter((p) => p._id !== targetId));
    setProductToDelete(null);

    try {
      const res = await deleteProduct(targetId, session?.accessToken);
      if (!res.success) {
        toast.error(res.message || "Failed to delete product");
        setProducts(previous);
      } else {
        toast.success("Product deleted successfully");
      }
    } catch {
      toast.error("Server error: Could not delete product");
      setProducts(previous);
    }
  };

  const getCategoryDisplay = (cat: string) => {
    switch (cat) {
      case "katan-silk":
        return "Katan Silk";
      case "half-silk":
        return "Half Silk";
      default:
        return cat;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-primary tracking-tight">
            All Products
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Total <strong>{products.length}</strong> saree combo items currently listed in catalog.
          </p>
        </div>

        <Link href="/admin/add-product">
          <Button className="bg-primary hover:bg-primary/95 text-primary-foreground text-xs gap-2 h-9.5 rounded-xl cursor-pointer shadow-xs">
            <Plus className="h-4 w-4" />
            <span>Add New Product</span>
          </Button>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card p-3.5 rounded-2xl border border-border">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by product name or color..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9.5 text-xs bg-background"
          />
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {[
            { id: "all", label: "All Categories" },
            { id: "katan-silk", label: "Katan Silk" },
            { id: "half-silk", label: "Half Silk" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                categoryFilter === cat.id
                  ? "bg-primary text-primary-foreground shadow-2xs font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-2xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Image</TableHead>
              <TableHead>Product & Combo Details</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price (Regular / Offer)</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead className="w-[130px]">Availability</TableHead>
              <TableHead className="text-right w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-muted-foreground text-xs">
                  No products found
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((product) => {
                const hasDiscount = Boolean(
                  product.discountPrice &&
                    product.discountPrice > 0 &&
                    product.discountPrice < product.price
                );
                const savings = hasDiscount
                  ? product.price - product.discountPrice!
                  : 0;

                return (
                  <TableRow key={product._id} className="hover:bg-muted/30">
                    {/* Thumbnail */}
                    <TableCell className="align-middle py-3">
                      <div className="relative h-14 w-12 rounded-xl overflow-hidden bg-muted border border-border/60 shrink-0">
                        {product.mainImage ? (
                          <Image
                            src={product.mainImage}
                            alt={product.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                            <Package className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                    </TableCell>

                    {/* Name & Combo contents */}
                    <TableCell className="align-middle py-3">
                      <span className="font-semibold text-xs text-foreground line-clamp-1 block">
                        {product.name}
                      </span>
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-0.5">
                        {product.colorName && <span>Color: {product.colorName}</span>}
                        <span>•</span>
                        <span>
                          {product.comboIncludes?.length || 0} combo items
                        </span>
                      </div>
                    </TableCell>

                    {/* Category */}
                    <TableCell className="align-middle py-3">
                      <Badge variant="secondary" className="text-[10px] font-medium">
                        {getCategoryDisplay(product.category)}
                      </Badge>
                    </TableCell>

                    {/* Price & Discount */}
                    <TableCell className="align-middle py-3">
                      {hasDiscount ? (
                        <div className="space-y-0.5">
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-sans font-bold text-xs text-foreground">
                              ৳{product.discountPrice!.toLocaleString("en-US")}
                            </span>
                            <span className="font-sans text-[11px] text-muted-foreground line-through">
                              ৳{product.price.toLocaleString("en-US")}
                            </span>
                          </div>
                          <Badge className="bg-amber-600 text-white border-0 text-[9px] px-1.5 py-0">
                            <Sparkles className="h-2.5 w-2.5 mr-0.5 inline" />
                            ৳{savings.toLocaleString("en-US")} OFF
                          </Badge>
                        </div>
                      ) : (
                        <span className="font-sans font-bold text-xs text-foreground">
                          ৳{product.price.toLocaleString("en-US")}
                        </span>
                      )}
                    </TableCell>

                    {/* Stock */}
                    <TableCell className="align-middle py-3">
                      <span className="font-sans text-xs font-semibold text-foreground">
                        {product.stock} units
                      </span>
                      {product.stock <= 3 && (
                        <span className="block text-[10px] text-amber-600 font-medium">
                          Low Stock!
                        </span>
                      )}
                    </TableCell>

                    {/* Availability Switch */}
                    <TableCell className="align-middle py-3">
                      <div className="flex items-center gap-2">
                        <Switch
                          size="sm"
                          checked={product.isAvailable}
                          onCheckedChange={() =>
                            handleToggleAvailability(product._id, product.isAvailable)
                          }
                        />
                        <span className="text-[11px] text-muted-foreground">
                          {product.isAvailable ? "In Stock" : "Disabled"}
                        </span>
                      </div>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right align-middle py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setProductToEdit(product)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                          title="Edit Product"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <Link
                          href={`/products/${product._id}`}
                          target="_blank"
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-primary transition-colors"
                          title="View Live Product"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setProductToDelete(product)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                          title="Delete Product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Edit Product Dialog */}
      <EditProductDialog
        product={productToEdit}
        open={Boolean(productToEdit)}
        onOpenChange={(open) => !open && setProductToEdit(null)}
        onProductUpdated={(updatedProduct) => {
          setProducts((prev) =>
            prev.map((p) => (p._id === updatedProduct._id ? updatedProduct : p))
          );
        }}
      />

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog
        open={Boolean(productToDelete)}
        onOpenChange={(open) => !open && setProductToDelete(null)}
      >
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-destructive flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              <span>Delete Product?</span>
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs sm:text-sm text-muted-foreground">
              Are you sure you want to delete &ldquo;{productToDelete?.name}&rdquo;? It will be permanently removed from the database and storefront.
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
    </div>
  );
}
