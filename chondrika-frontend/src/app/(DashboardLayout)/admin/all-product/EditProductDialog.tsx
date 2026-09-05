"use client";

import { useState } from "react";
import { IProduct } from "@/types/product";
import { updateProduct } from "@/services/product.service";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Plus,
  Edit3,
  Sparkles,
  CheckCircle2,
  Loader2,
  Tag,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { ImageUploadDropzone } from "@/components/ui/ImageUploadDropzone";

const comboSuggestions = [
  "ম্যাচিং ব্লাউজ পিস",
  "ভেলভেট চুড়ি",
  "গলার মালা",
  "কানের দুল",
  "টিপ",
  "খোঁপার কাঁটা",
  "হাতের আংটি",
  "গোলাপ গাজরা",
  "মেহেদী",
];

interface EditProductDialogProps {
  product: IProduct | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProductUpdated: (updated: IProduct) => void;
}

interface EditProductFormContentProps {
  product: IProduct;
  onClose: () => void;
  onProductUpdated: (updated: IProduct) => void;
}

function EditProductFormContent({
  product,
  onClose,
  onProductUpdated,
}: EditProductFormContentProps) {
  const { data: session } = useSession();

  const [name, setName] = useState(product.name || "");
  const [category, setCategory] = useState<"katan-silk" | "half-silk">(
    product.category === "half-silk" ? "half-silk" : "katan-silk"
  );
  const [price, setPrice] = useState(String(product.price ?? ""));
  const [discountPrice, setDiscountPrice] = useState(
    product.discountPrice ? String(product.discountPrice) : ""
  );
  const [colorName, setColorName] = useState(product.colorName || "");
  const [stock, setStock] = useState(String(product.stock ?? "10"));
  const [description, setDescription] = useState(product.description || "");
  const [isAvailable, setIsAvailable] = useState(product.isAvailable ?? true);
  const [isActive, setIsActive] = useState(product.isActive ?? true);

  // Combo Items Tags
  const [comboIncludes, setComboIncludes] = useState<string[]>(
    product.comboIncludes && product.comboIncludes.length > 0
      ? [...product.comboIncludes]
      : ["ম্যাচিং ব্লাউজ পিস", "ভেলভেট চুড়ি"]
  );
  const [newComboItem, setNewComboItem] = useState("");

  // Images setup
  const initialMainImage =
    product.mainImage ||
    (product.images && product.images.length > 0 ? product.images[0] : "");

  const initialExtraImages =
    product.images && product.images.length > 0
      ? product.images.filter((img) => img !== initialMainImage)
      : [];

  const [mainImage, setMainImage] = useState(initialMainImage);
  const [extraImages, setExtraImages] = useState<string[]>(initialExtraImages);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Add Combo Item tag
  const handleAddComboItem = () => {
    const trimmed = newComboItem.trim();
    if (trimmed && !comboIncludes.includes(trimmed)) {
      setComboIncludes((prev) => [...prev, trimmed]);
      setNewComboItem("");
    }
  };

  const handleRemoveComboItem = (index: number) => {
    setComboIncludes((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddSuggestion = (item: string) => {
    if (!comboIncludes.includes(item)) {
      setComboIncludes((prev) => [...prev, item]);
    }
  };

  // Pricing calculations
  const numPrice = Number(price) || 0;
  const numDiscountPrice = discountPrice ? Number(discountPrice) : undefined;
  const hasValidDiscount =
    Boolean(numDiscountPrice && numDiscountPrice > 0 && numDiscountPrice < numPrice);
  const savings = hasValidDiscount ? numPrice - numDiscountPrice! : 0;
  const discountPercent =
    hasValidDiscount && numPrice > 0
      ? Math.round((savings / numPrice) * 100)
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Please provide a product title");
      return;
    }
    if (numPrice <= 0) {
      toast.error("Please enter a valid regular price");
      return;
    }
    if (numDiscountPrice && numDiscountPrice >= numPrice) {
      toast.error("Discount price must be less than regular price");
      return;
    }
    if (!mainImage.trim()) {
      toast.error("Please provide a main thumbnail image");
      return;
    }
    if (!description.trim()) {
      toast.error("Please provide product details and description");
      return;
    }

    const allImages = [
      mainImage.trim(),
      ...extraImages.filter(
        (img) => img.trim() !== "" && img.trim() !== mainImage.trim()
      ),
    ];

    const payload = {
      name: name.trim(),
      category,
      price: numPrice,
      discountPrice: hasValidDiscount ? numDiscountPrice : undefined,
      colorName: colorName.trim() || "Multicolor",
      stock: Number(stock) >= 0 ? Number(stock) : 0,
      description: description.trim(),
      comboIncludes,
      mainImage: mainImage.trim(),
      images: allImages,
      isAvailable,
      isActive,
    };

    setIsSubmitting(true);

    try {
      const res = await updateProduct(
        product._id,
        payload,
        session?.accessToken
      );
      if (res.success && res.data) {
        toast.success("Product updated successfully!");
        onProductUpdated(res.data);
        onClose();
      } else {
        toast.error(res.message || "Failed to update product");
      }
    } catch {
      toast.error("Server error while updating product");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Modal Header */}
      <DialogHeader className="px-6 py-4 border-b border-border/70 bg-muted/20 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-primary/10 text-primary">
            <Edit3 className="h-5 w-5" />
          </div>
          <div>
            <DialogTitle className="text-base sm:text-lg font-bold text-foreground">
              Edit Product
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {product.name}
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      {/* Modal Scrollable Body */}
      <form id="edit-product-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* 1. Basic Info */}
            <div className="p-4 rounded-xl border border-border bg-background space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Basic Information
              </h3>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5">
                  Product Name (Bengali / English) <span className="text-destructive">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="e.g. অফ-হোয়াইট কাতান সিল্ক শাড়ি কম্বো"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-9.5 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Category <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as "katan-silk" | "half-silk")
                    }
                    className="w-full h-9.5 rounded-xl border border-border bg-background px-3 text-xs text-foreground cursor-pointer"
                  >
                    <option value="katan-silk">Katan Silk (কাতান সিল্ক)</option>
                    <option value="half-silk">Half Silk (হাফ সিল্ক)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Color / Shade Name
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g. Maroon, Off-White, Magenta"
                    value={colorName}
                    onChange={(e) => setColorName(e.target.value)}
                    className="h-9.5 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* 2. Pricing & Stock */}
            <div className="p-4 rounded-xl border border-border bg-background space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Pricing & Inventory
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Regular Price (৳) <span className="text-destructive">*</span>
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="1450"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    className="h-9.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Offer Price (৳)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="1250"
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    className="h-9.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Stock Quantity <span className="text-destructive">*</span>
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="10"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                    className="h-9.5 text-xs"
                  />
                </div>
              </div>

              {hasValidDiscount && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                    <span className="text-amber-800 dark:text-amber-300 font-medium text-[11px]">
                      Discount: <strong>৳{savings.toLocaleString("en-US")}</strong> ({discountPercent}% OFF)
                    </span>
                  </div>
                  <Badge className="bg-amber-600 text-white border-0 text-[10px] px-1.5 py-0">
                    {discountPercent}% OFF
                  </Badge>
                </div>
              )}
            </div>

            {/* 3. Combo Inclusions */}
            <div className="p-4 rounded-xl border border-border bg-background space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Combo Package Inclusions
                </h3>
                <span className="text-[11px] text-muted-foreground">
                  {comboIncludes.length} items included
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 min-h-8 p-2.5 rounded-xl border border-dashed border-border bg-muted/20">
                {comboIncludes.length === 0 ? (
                  <span className="text-[11px] text-muted-foreground">
                    Add combo items below...
                  </span>
                ) : (
                  comboIncludes.map((item, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20 text-[11px] font-medium"
                    >
                      <CheckCircle2 className="h-3 w-3 text-secondary" />
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveComboItem(idx)}
                        className="hover:text-destructive text-muted-foreground ml-1 cursor-pointer"
                      >
                        ✕
                      </button>
                    </span>
                  ))
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="e.g. Matching Blouse Piece, Velvet Bangles..."
                    value={newComboItem}
                    onChange={(e) => setNewComboItem(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddComboItem();
                      }
                    }}
                    className="pl-8 h-8.5 text-xs"
                  />
                </div>
                <Button
                  type="button"
                  onClick={handleAddComboItem}
                  variant="outline"
                  className="h-8.5 text-xs px-2.5 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add
                </Button>
              </div>

              <div className="flex flex-wrap gap-1 pt-1">
                {comboSuggestions.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => handleAddSuggestion(sug)}
                    disabled={comboIncludes.includes(sug)}
                    className="px-2 py-0.5 rounded bg-muted text-[10px] font-medium text-foreground hover:bg-secondary/20 disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    + {sug}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Description */}
            <div className="p-4 rounded-xl border border-border bg-background space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Product Description <span className="text-destructive">*</span>
              </h3>
              <textarea
                rows={4}
                required
                placeholder="Write fabric details, craftsmanship, and combo items description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-border bg-background p-3 text-xs leading-relaxed text-foreground focus:outline-hidden focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          {/* Right Column (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Main Image */}
            <div className="p-4 rounded-xl border border-border bg-background space-y-3">
              <ImageUploadDropzone
                mode="single"
                value={mainImage}
                onChange={setMainImage}
                label="Main Thumbnail Image"
              />
            </div>

            {/* Extra Images */}
            <div className="p-4 rounded-xl border border-border bg-background space-y-3">
              <ImageUploadDropzone
                mode="multiple"
                values={extraImages}
                onChange={setExtraImages}
                label="Gallery Images (Max 10)"
                maxFiles={10}
              />
            </div>

            {/* Status Switches */}
            <div className="p-4 rounded-xl border border-border bg-background space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Status & Controls
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-foreground block">
                    In Stock (Available)
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    Customers can add this item to cart
                  </span>
                </div>
                <Switch
                  checked={isAvailable}
                  onCheckedChange={setIsAvailable}
                />
              </div>

              <div className="flex items-center justify-between border-t border-border/60 pt-2.5">
                <div>
                  <span className="text-xs font-semibold text-foreground block">
                    Active (Visible)
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    Product appears in public catalog & searches
                  </span>
                </div>
                <Switch
                  checked={isActive}
                  onCheckedChange={setIsActive}
                />
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Modal Footer */}
      <div className="px-6 py-3.5 border-t border-border/70 bg-muted/20 flex items-center justify-end gap-2 shrink-0">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSubmitting}
          className="h-9 text-xs cursor-pointer rounded-xl"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          form="edit-product-form"
          disabled={isSubmitting}
          className="h-9 text-xs bg-primary hover:bg-primary/95 text-primary-foreground font-semibold cursor-pointer rounded-xl px-4"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="h-3.5 w-3.5 mr-1.5" />
              <span>Save Changes</span>
            </>
          )}
        </Button>
      </div>
    </>
  );
}

export default function EditProductDialog({
  product,
  open,
  onOpenChange,
  onProductUpdated,
}: EditProductDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[92vh] flex flex-col p-0 overflow-hidden gap-0 rounded-2xl border-border bg-card">
        {product && (
          <EditProductFormContent
            key={product._id}
            product={product}
            onClose={() => onOpenChange(false)}
            onProductUpdated={onProductUpdated}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
