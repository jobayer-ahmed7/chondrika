"use client";

import { useState, useRef, ChangeEvent, DragEvent } from "react";
import Image from "next/image";
import {
  UploadCloud,
  Loader2,
  Trash2,
  Link as LinkIcon,
  ImageIcon,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/lib/sweetalert";
import { uploadSingleImage, uploadMultipleImages } from "@/services/upload.service";
import { useSession } from "next-auth/react";

interface SingleUploadProps {
  mode: "single";
  value: string;
  onChange: (url: string) => void;
  label?: string;
  aspectRatio?: string;
}

interface MultipleUploadProps {
  mode: "multiple";
  values: string[];
  onChange: (urls: string[]) => void;
  label?: string;
  maxFiles?: number;
}

type ImageUploadDropzoneProps = SingleUploadProps | MultipleUploadProps;

const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export function ImageUploadDropzone(props: ImageUploadDropzoneProps) {
  const { data: session } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [inputMode, setInputMode] = useState<"upload" | "url">("upload");
  const [manualUrl, setManualUrl] = useState("");

  const validateFile = (file: File): boolean => {
    if (!file.type.startsWith("image/")) {
      toast.error(`"${file.name}" একটি বৈধ ইমেজ ফাইল নয়।`);
      return false;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error(`"${file.name}" ছবির সাইজ ৫ মেগাবাইটের বেশি। অনুগ্রহ করে ৫MB-র নিচের ছবি নির্বাচন করুন।`);
      return false;
    }
    return true;
  };

  const handleFilesUpload = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    const validFiles = fileArray.filter(validateFile);
    if (validFiles.length === 0) return;

    setIsUploading(true);

    try {
      if (props.mode === "single") {
        const file = validFiles[0];
        const res = await uploadSingleImage(file, session?.accessToken);

        if (res.success && res.data?.url) {
          props.onChange(res.data.url);
          toast.success("ছবি সফলভাবে আপলোড হয়েছে!");
        } else {
          toast.error(res.message || "ছবি আপলোড করতে সমস্যা হয়েছে।");
        }
      } else {
        // Multi-image upload
        const currentCount = props.values.length;
        const maxFiles = props.maxFiles || 10;
        const remainingSlots = maxFiles - currentCount;

        if (remainingSlots <= 0) {
          toast.error(`সর্বোচ্চ ${maxFiles}টি ছবি যুক্ত করা যাবে।`);
          return;
        }

        const filesToUpload = validFiles.slice(0, remainingSlots);
        const res = await uploadMultipleImages(filesToUpload, session?.accessToken);

        if (res.success && Array.isArray(res.data)) {
          const newUrls = res.data.map((item) => item.url);
          props.onChange([...props.values, ...newUrls]);
          toast.success(`${newUrls.length}টি ছবি সফলভাবে আপলোড হয়েছে!`);
        } else {
          toast.error(res.message || "ছবিগুলো আপলোড করতে সমস্যা হয়েছে।");
        }
      }
    } catch {
      toast.error("সার্ভারে ছবি আপলোড করতে সমস্যা দেখা দিয়েছে।");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesUpload(e.dataTransfer.files);
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFilesUpload(e.target.files);
    }
  };

  const handleAddManualUrl = () => {
    const trimmed = manualUrl.trim();
    if (!trimmed) return;

    if (props.mode === "single") {
      props.onChange(trimmed);
      setManualUrl("");
      toast.success("ছবির URL যুক্ত করা হয়েছে");
    } else {
      if (!props.values.includes(trimmed)) {
        props.onChange([...props.values, trimmed]);
        setManualUrl("");
        toast.success("ছবির URL গ্যালারিতে যোগ করা হয়েছে");
      }
    }
  };

  const handleRemoveSingle = () => {
    if (props.mode === "single") {
      props.onChange("");
    }
  };

  const handleRemoveMultiple = (index: number) => {
    if (props.mode === "multiple") {
      props.onChange(props.values.filter((_, i) => i !== index));
    }
  };

  // SINGLE MODE RENDER
  if (props.mode === "single") {
    return (
      <div className="space-y-3">
        {/* Toggle Mode Bar */}
        <div className="flex items-center justify-between">
          <label className="block text-xs font-semibold text-foreground">
            {props.label || "প্রধান ছবি (Main Thumbnail)"} <span className="text-destructive">*</span>
          </label>
          <div className="flex items-center gap-1 bg-muted/60 p-0.5 rounded-lg text-[11px]">
            <button
              type="button"
              onClick={() => setInputMode("upload")}
              className={`px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                inputMode === "upload"
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              আপলোড
            </button>
            <button
              type="button"
              onClick={() => setInputMode("url")}
              className={`px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                inputMode === "url"
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              URL
            </button>
          </div>
        </div>

        {/* URL Input Form */}
        {inputMode === "url" && (
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <LinkIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={props.value}
                onChange={(e) => props.onChange(e.target.value)}
                className="pl-8.5 h-9 text-xs"
              />
            </div>
            {props.value && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleRemoveSingle}
                className="h-9 px-2 text-destructive hover:bg-destructive/10 cursor-pointer"
                title="মুছে ফেলুন"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}

        {/* Dropzone & Preview Box */}
        {inputMode === "upload" && !props.value && (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`relative border-2 border-dashed rounded-2xl p-6 transition-all text-center cursor-pointer flex flex-col items-center justify-center gap-2 ${
              isDragging
                ? "border-primary bg-primary/5 scale-[0.99]"
                : "border-border hover:border-primary/50 hover:bg-muted/30 bg-muted/10"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleFileInputChange}
            />

            {isUploading ? (
              <div className="flex flex-col items-center justify-center py-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
                <span className="text-xs font-medium text-foreground">
                  ক্লাউডিনারিতে আপলোড হচ্ছে...
                </span>
                <span className="text-[11px] text-muted-foreground mt-0.5">
                  অনুগ্রহ করে অপেক্ষা করুন
                </span>
              </div>
            ) : (
              <>
                <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-1">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-foreground">
                    ছবি টেনে এনে ড্রপ করুন অথবা ব্রাউজ করুন
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    JPG, PNG, WEBP (সর্বোচ্চ ৫ মেগাবাইট)
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {/* Display Preview if Image exists */}
        {props.value && (
          <div className="relative aspect-4/5 w-full overflow-hidden rounded-2xl border border-border bg-muted/40 group">
            <Image
              src={props.value}
              alt="Main Preview"
              fill
              sizes="(max-width: 768px) 100vw, 350px"
              className="object-cover"
              onError={(e) => {
                (e.target as HTMLElement).style.display = "none";
              }}
            />
            {/* Overlay Actions */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  fileInputRef.current?.click();
                }}
                className="text-xs h-8 bg-background/90 hover:bg-background text-foreground cursor-pointer shadow-md"
              >
                ছবি পরিবর্তন করুন
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={handleRemoveSingle}
                className="text-xs h-8 cursor-pointer shadow-md"
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                মুছুন
              </Button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleFileInputChange}
            />
          </div>
        )}
      </div>
    );
  }

  // MULTIPLE GALLERY MODE RENDER
  const maxFiles = props.maxFiles || 10;
  return (
    <div className="space-y-3">
      {/* Header & Toggle */}
      <div className="flex items-center justify-between">
        <div>
          <label className="block text-xs font-semibold text-foreground">
            {props.label || "অতিরিক্ত ছবিসমূহ (Gallery Images)"}
          </label>
          <span className="text-[11px] text-muted-foreground">
            {props.values.length}/{maxFiles} টি ছবি যুক্ত করা হয়েছে
          </span>
        </div>
        <div className="flex items-center gap-1 bg-muted/60 p-0.5 rounded-lg text-[11px]">
          <button
            type="button"
            onClick={() => setInputMode("upload")}
            className={`px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
              inputMode === "upload"
                ? "bg-background text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            আপলোড
          </button>
          <button
            type="button"
            onClick={() => setInputMode("url")}
            className={`px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
              inputMode === "url"
                ? "bg-background text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            URL
          </button>
        </div>
      </div>

      {/* URL Input Form */}
      {inputMode === "url" && (
        <div className="flex items-center gap-2">
          <Input
            type="url"
            placeholder="ছবির URL দিন..."
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddManualUrl();
              }
            }}
            className="h-9 text-xs flex-1"
          />
          <Button
            type="button"
            size="sm"
            onClick={handleAddManualUrl}
            className="h-9 text-xs cursor-pointer"
          >
            যোগ
          </Button>
        </div>
      )}

      {/* Dropzone for Multi upload */}
      {inputMode === "upload" && props.values.length < maxFiles && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border border-dashed rounded-xl p-4 transition-all text-center cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50 hover:bg-muted/30 bg-muted/10"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFileInputChange}
          />

          {isUploading ? (
            <div className="flex items-center gap-2 py-2">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span className="text-xs font-medium text-foreground">
                ক্লাউডিনারিতে আপলোড হচ্ছে...
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
              <Plus className="h-4 w-4 text-primary" />
              <span className="text-xs font-medium">
                একাধিক ছবি আপলোড করতে ক্লিক করুন বা ড্রপ করুন
              </span>
            </div>
          )}
        </div>
      )}

      {/* Gallery Grid */}
      {props.values.length > 0 && (
        <div className="grid grid-cols-3 gap-2 pt-1">
          {props.values.map((img, idx) => (
            <div
              key={idx}
              className="group relative aspect-square rounded-xl overflow-hidden border border-border bg-muted"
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
                onClick={() => handleRemoveMultiple(idx)}
                className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/75 text-white flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 hover:bg-destructive transition-all cursor-pointer shadow-sm"
                title="মুছুন"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {props.values.length === 0 && inputMode === "url" && (
        <div className="flex flex-col items-center justify-center p-4 text-center text-muted-foreground border border-dashed rounded-xl">
          <ImageIcon className="h-6 w-6 mb-1 text-muted-foreground/60" />
          <span className="text-[11px]">কোনো অতিরিক্ত ছবি যুক্ত করা হয়নি</span>
        </div>
      )}
    </div>
  );
}
