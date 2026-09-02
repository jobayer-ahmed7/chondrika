"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createProduct } from "@/services/product.service";
import {
  ArrowLeft,
  Plus,
  PackagePlus,
  Sparkles,
  CheckCircle2,
  ImageIcon,
  Loader2,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useSession } from "next-auth/react";

const comboSuggestions = [
  "ম্যাচিং ব্লাউজ পিস",
  "ভেলভেট চুড়ি",
  "গলার মালা",
  "কানের দুল",
  "টিপ",
  "খোঁপার কাঁটা",
  "হাতের আংটি",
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
  const [newExtraImage, setNewExtraImage] = useState("");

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

  // Add Extra Image
  const handleAddExtraImage = () => {
    const trimmed = newExtraImage.trim();
    if (trimmed && !extraImages.includes(trimmed)) {
      setExtraImages((prev) => [...prev, trimmed]);
      setNewExtraImage("");
    }
  };

  const handleRemoveExtraImage = (index: number) => {
    setExtraImages((prev) => prev.filter((_, i) => i !== index));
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
      toast.error("প্রোডাক্টের নাম প্রদান করুন");
      return;
    }
    if (numPrice <= 0) {
      toast.error("সঠিক নিয়মিত মূল্য প্রদান করুন");
      return;
    }
    if (numDiscountPrice && numDiscountPrice >= numPrice) {
      toast.error("ডিসকাউন্ট মূল্য অবশ্যই নিয়মিত মূল্যের চেয়ে কম হতে হবে");
      return;
    }
    if (!mainImage.trim()) {
      toast.error("প্রধান ছবির URL প্রদান করুন");
      return;
    }
    if (!description.trim()) {
      toast.error("প্রোডাক্টের বিস্তারিত বিবরণ প্রদান করুন");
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
      colorName: colorName.trim() || "মাল্টিকালার",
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
        toast.success("নতুন প্রোডাক্ট সফলভাবে তৈরি করা হয়েছে!");
        router.push("/admin/all-product");
      } else {
        toast.error(res.message || "প্রোডাক্ট তৈরিতে সমস্যা হয়েছে");
      }
    } catch {
      toast.error("সার্ভারে সমস্যা দেখা দিয়েছে");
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
              <span>সকল প্রোডাক্টে ফিরে যান</span>
            </Link>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-primary tracking-tight flex items-center gap-2">
            <PackagePlus className="h-7 w-7 text-secondary" />
            <span>নতুন প্রোডাক্ট যোগ করুন</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            চন্দ্রিকার কালেকশনে নতুন ঐতিহ্যবাহী শাড়ি কম্বো অন্তর্ভুক্ত করুন।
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
                সাধারণ তথ্য (Basic Info)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5">
                  প্রোডাক্টের নাম (বাংলায়) <span className="text-destructive">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="যেমন: অফ-হোয়াইট কাতান সিল্ক শাড়ি কম্বো"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-10 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    ক্যাটাগরি <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as "katan-silk" | "half-silk")
                    }
                    className="w-full h-10 rounded-xl border border-border bg-background px-3 text-xs text-foreground cursor-pointer"
                  >
                    <option value="katan-silk">কাতান সিল্ক (Katan Silk)</option>
                    <option value="half-silk">হাফ সিল্ক (Half Silk)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    রং / শেড (Color Name)
                  </label>
                  <Input
                    type="text"
                    placeholder="যেমন: মেরুন, অফ-হোয়াইট, রানি গোলাপি"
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
                মূল্য ও ইনভেন্টরি (Pricing & Stock)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Regular Price */}
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    নিয়মিত মূল্য (৳ BDT) <span className="text-destructive">*</span>
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="যেমন: 1450"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    className="h-10 text-xs"
                  />
                </div>

                {/* Discounted Price */}
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    অফার মূল্য / ডিসকাউন্ট মূল্য (৳ BDT)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="যেমন: 1250 (ঐচ্ছিক)"
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    className="h-10 text-xs"
                  />
                </div>

                {/* Stock */}
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    মজুত সংখ্যা (Stock) <span className="text-destructive">*</span>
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
                      গ্রাহকরা পাচ্ছেন <strong>৳{savings}</strong> ছাড় ({discountPercent}% অফার)!
                    </span>
                  </div>
                  <Badge className="bg-amber-600 text-white border-0 text-[11px]">
                    {discountPercent}% ছাড়
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 3. Combo Package Contents Card */}
          <Card className="rounded-2xl border-border">
            <CardHeader className="pb-4 border-b border-border/60">
              <CardTitle className="text-base font-bold text-foreground flex items-center justify-between">
                <span>কম্বো প্যাকেজে যা যা থাকছে (Combo Includes)</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {comboIncludes.length} টি আইটেম যুক্ত
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              {/* Added Tags */}
              <div className="flex flex-wrap gap-2 min-h-10 p-3 rounded-xl border border-dashed border-border bg-muted/20">
                {comboIncludes.length === 0 ? (
                  <span className="text-xs text-muted-foreground">
                    নিচে থেকে আইটেম যুক্ত করুন বা টাইপ করে এন্টার চাপুন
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
                    placeholder="যেমন: ম্যাচিং চুড়ি, মালা, ইত্যাদি..."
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
                  <span>যুক্ত করুন</span>
                </Button>
              </div>

              {/* Suggestions */}
              <div>
                <span className="text-[11px] text-muted-foreground block mb-2 font-medium">
                  দ্রুত যুক্ত করার পরামর্শ:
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
                বিস্তারিত বিবরণ (Description)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <textarea
                rows={5}
                required
                placeholder="শাড়ির উপাদান, কোয়ালিটি, আঁচল ও বর্ডারের কারুকাজ এবং কম্বো সামগ্রীর বিস্তারিত বিবরণ বাংলায় লিখুন..."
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
                প্রধান ছবি (Main Thumbnail)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5">
                  ছবির URL <span className="text-destructive">*</span>
                </label>
                <Input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={mainImage}
                  onChange={(e) => setMainImage(e.target.value)}
                  required
                  className="h-9.5 text-xs"
                />
              </div>

              {/* Main Image Live Preview */}
              <div className="relative aspect-4/5 w-full overflow-hidden rounded-xl border border-border bg-muted/40 flex items-center justify-center">
                {mainImage ? (
                  <Image
                    src={mainImage}
                    alt="Main Preview"
                    fill
                    sizes="(max-width: 768px) 100vw, 350px"
                    className="object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-4 text-center text-muted-foreground">
                    <ImageIcon className="h-8 w-8 mb-2 stroke-[1.5]" />
                    <span className="text-xs">ছবির URL দিলে এখানে প্রিভিউ দেখাবে</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Extra Images Card */}
          <Card className="rounded-2xl border-border">
            <CardHeader className="pb-4 border-b border-border/60">
              <CardTitle className="text-base font-bold text-foreground">
                অতিরিক্ত ছবিসমূহ (Gallery Images)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              <div className="flex items-center gap-2">
                <Input
                  type="url"
                  placeholder="ছবির URL দিন..."
                  value={newExtraImage}
                  onChange={(e) => setNewExtraImage(e.target.value)}
                  className="h-9 text-xs flex-1"
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={handleAddExtraImage}
                  className="h-9 text-xs cursor-pointer"
                >
                  যোগ
                </Button>
              </div>

              {/* Gallery Grid */}
              {extraImages.length > 0 && (
                <div className="grid grid-cols-3 gap-2 pt-2">
                  {extraImages.map((img, idx) => (
                    <div
                      key={idx}
                      className="group relative aspect-square rounded-lg overflow-hidden border border-border bg-muted"
                    >
                      <Image
                        src={img}
                        alt={`Extra ${idx + 1}`}
                        fill
                        sizes="90px"
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveExtraImage(idx)}
                        className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/70 text-white flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Visibility & Status Card */}
          <Card className="rounded-2xl border-border">
            <CardHeader className="pb-4 border-b border-border/60">
              <CardTitle className="text-base font-bold text-foreground">
                স্ট্যাটাস ও পাবলিশ
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-foreground block">
                    স্টকে উপলব্ধ (In Stock)
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    গ্রাহক কার্টে যোগ করতে পারবে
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
                    সক্রিয় রাখুন (Active)
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    ওয়েবসাইটে প্রোডাক্টটি দৃশ্যমান হবে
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
                    <span>প্রোডাক্ট সেভ করা হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-1.5" />
                    <span>প্রোডাক্ট প্রকাশ করুন</span>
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
