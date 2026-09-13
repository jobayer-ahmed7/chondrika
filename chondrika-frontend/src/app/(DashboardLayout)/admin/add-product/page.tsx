"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createProduct } from "@/services/product.service";
import {
  ArrowLeft,
  Plus,
  PackagePlus,
  Sparkles,
  CheckCircle2,
  Loader2,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/lib/sweetalert";
import { useSession } from "next-auth/react";
import { ImageUploadDropzone } from "@/components/ui/ImageUploadDropzone";

export const comboSuggestions = [
  "হাফ সিল্ক শাড়ি",
  "কাতান শাড়ি",
  "ম্যাচিং ব্লাউজ পিস (শাড়ির সাথে লাগানো)",
  "ইন্ডিয়ান ভেলভেট চুড়ি (২ মুঠা)",
  "বেলি গাজরা",
  "গোলাপ গাজরা",
  "কান টানা সহ গলা ও কানের সেট (ছবিতে দেওয়া)",
  "গলা ও কানের সেট (ছবিতে দেওয়া)",
  "মেহেদী",
  "টিপ",
 
 
];




export default function AddProductPage() {
  const router = useRouter();
  const { data: session } = useSession();

  const [name, setName] = useState("");
  const [category, setCategory] = useState<"katan-silk" | "half-silk">("katan-silk");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [colorName, setColorName] = useState("");
  const [stock, setStock] = useState("10");
  const [description, setDescription] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [isActive, setIsActive] = useState(true);

  // Combo Items Tags
  const [comboIncludes, setComboIncludes] = useState<string[]>([
    "ম্যাচিং ব্লাউজ পিস",
    "ভেলভেট চুড়ি",
  ]);
  const [newComboItem, setNewComboItem] = useState("");

  // Images
  const [mainImage, setMainImage] = useState("");
  const [extraImages, setExtraImages] = useState<string[]>([]);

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
      toast.error("Please enter a product title");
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
      ...extraImages.filter((img) => img.trim() !== ""),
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
      const res = await createProduct(payload, session?.accessToken);
      if (res.success) {
        toast.success("New product created successfully!");
        router.push("/admin/all-product");
      } else {
        toast.error(res.message || "Failed to create product");
      }
    } catch {
      toast.error("Server error while creating product");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/admin/all-product"
              className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to All Products</span>
            </Link>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-primary tracking-tight flex items-center gap-2">
            <PackagePlus className="h-7 w-7 text-secondary" />
            <span>Add New Product</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Add a new traditional saree combo package into Chondrika catalog.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form Details (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Basic Info Card */}
          <Card className="rounded-2xl border-border">
            <CardHeader className="pb-4 border-b border-border/60">
              <CardTitle className="text-base font-bold text-foreground">
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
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
                  className="h-10 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Category <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as "katan-silk" | "half-silk")
                    }
                    className="w-full h-10 rounded-xl border border-border bg-background px-3 text-xs text-foreground cursor-pointer"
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
                    className="h-10 text-xs"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 2. Pricing & Inventory Card */}
          <Card className="rounded-2xl border-border">
            <CardHeader className="pb-4 border-b border-border/60">
              <CardTitle className="text-base font-bold text-foreground">
                Pricing & Inventory
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Regular Price */}
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Regular Price (৳ BDT) <span className="text-destructive">*</span>
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="e.g. 1450"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    className="h-10 text-xs"
                  />
                </div>

                {/* Discounted Price */}
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Offer / Discount Price (৳ BDT)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="e.g. 1250 (optional)"
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    className="h-10 text-xs"
                  />
                </div>

                {/* Stock */}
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
                    className="h-10 text-xs"
                  />
                </div>
              </div>

              {/* Discount Indicator Box */}
              {hasValidDiscount && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-600 shrink-0" />
                    <span className="text-amber-800 dark:text-amber-300 font-medium">
                      Customers save <strong>৳{savings.toLocaleString("en-US")}</strong> ({discountPercent}% OFF offer)!
                    </span>
                  </div>
                  <Badge className="bg-amber-600 text-white border-0 text-[11px]">
                    {discountPercent}% OFF
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 3. Combo Package Contents Card */}
          <Card className="rounded-2xl border-border">
            <CardHeader className="pb-4 border-b border-border/60">
              <CardTitle className="text-base font-bold text-foreground flex items-center justify-between">
                <span>Combo Package Inclusions</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {comboIncludes.length} items added
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              {/* Added Tags */}
              <div className="flex flex-wrap gap-2 min-h-10 p-3 rounded-xl border border-dashed border-border bg-muted/20">
                {comboIncludes.length === 0 ? (
                  <span className="text-xs text-muted-foreground">
                    Add combo items below or type and press Enter
                  </span>
                ) : (
                  comboIncludes.map((item, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-primary/10 text-primary border border-primary/20 text-xs font-medium"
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

              {/* Tag Input */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="e.g. Matching Bangles, Necklace..."
                    value={newComboItem}
                    onChange={(e) => setNewComboItem(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddComboItem();
                      }
                    }}
                    className="pl-9 h-9.5 text-xs"
                  />
                </div>
                <Button
                  type="button"
                  onClick={handleAddComboItem}
                  variant="outline"
                  className="h-9.5 text-xs gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </Button>
              </div>

              {/* Suggestions */}
              <div>
                <span className="text-[11px] text-muted-foreground block mb-2 font-medium">
                  Quick suggestion tags:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {comboSuggestions.map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => handleAddSuggestion(sug)}
                      disabled={comboIncludes.includes(sug)}
                      className="px-2.5 py-1 rounded-md bg-muted text-[11px] font-medium text-foreground hover:bg-secondary/20 hover:text-secondary-foreground disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      + {sug}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 4. Description Card */}
          <Card className="rounded-2xl border-border">
            <CardHeader className="pb-4 border-b border-border/60">
              <CardTitle className="text-base font-bold text-foreground">
                Product Description
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <textarea
                rows={5}
                required
                placeholder="Write saree material, quality, border work, and combo package description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-border bg-background p-3 text-xs leading-relaxed text-foreground focus:outline-hidden focus:ring-2 focus:ring-primary/20"
              />
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Images & Publish (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Main Image Card */}
          <Card className="rounded-2xl border-border">
            <CardHeader className="pb-4 border-b border-border/60">
              <CardTitle className="text-base font-bold text-foreground">
                Main Thumbnail
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <ImageUploadDropzone
                mode="single"
                value={mainImage}
                onChange={setMainImage}
                label="Main Product Image"
              />
            </CardContent>
          </Card>

          {/* Extra Images Card */}
          <Card className="rounded-2xl border-border">
            <CardHeader className="pb-4 border-b border-border/60">
              <CardTitle className="text-base font-bold text-foreground">
                Gallery Images
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <ImageUploadDropzone
                mode="multiple"
                values={extraImages}
                onChange={setExtraImages}
                label="Gallery Images (Max 10)"
                maxFiles={10}
              />
            </CardContent>
          </Card>

          {/* Visibility & Status Card */}
          <Card className="rounded-2xl border-border">
            <CardHeader className="pb-4 border-b border-border/60">
              <CardTitle className="text-base font-bold text-foreground">
                Status & Publishing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-foreground block">
                    In Stock (Available)
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    Customers can add this item to cart
                  </span>
                </div>
                <Switch
                  checked={isAvailable}
                  onCheckedChange={setIsAvailable}
                />
              </div>

              <div className="flex items-center justify-between border-t border-border/60 pt-3">
                <div>
                  <span className="text-xs font-semibold text-foreground block">
                    Active (Visible)
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    Product is visible on storefront
                  </span>
                </div>
                <Switch
                  checked={isActive}
                  onCheckedChange={setIsActive}
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-xs sm:text-sm hover:bg-primary/95 cursor-pointer shadow-md mt-4"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    <span>Publishing product...</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-1.5" />
                    <span>Publish Product</span>
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
