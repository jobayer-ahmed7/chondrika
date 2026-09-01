"use client";

import { useState } from "react";
import Image from "next/image";
import { Package, ChevronLeft, ChevronRight } from "lucide-react";

interface ProductGalleryProps {
  name: string;
  images: string[];
  mainImage: string;
}

export default function ProductGallery({
  name,
  images = [],
  mainImage,
}: ProductGalleryProps) {
  const allImages = images?.length > 0 ? images : mainImage ? [mainImage] : [];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageError, setImageError] = useState(false);

  const currentImage = allImages[selectedIndex] || mainImage;

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-4">
      {/* Main Image Display */}
      <div className="relative aspect-4/5 w-full overflow-hidden rounded-3xl border border-border/80 bg-muted/20 shadow-xs">
        {currentImage && !imageError ? (
          <Image
            src={currentImage}
            alt={`${name} - ছবি ${selectedIndex + 1}`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 40vw"
            className="object-cover transition-transform duration-500 hover:scale-105"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-linear-to-br from-primary/5 to-secondary/10 p-8 text-center">
            <Package className="h-20 w-20 text-secondary/60 mb-3" />
            <span className="font-serif text-base text-foreground/70">{name}</span>
          </div>
        )}

        {/* Navigation Arrows for multiple images */}
        {allImages.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              type="button"
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-background/80 text-foreground shadow-md backdrop-blur-md transition hover:bg-background cursor-pointer"
              aria-label="পূর্ববর্তী ছবি"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={handleNext}
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-background/80 text-foreground shadow-md backdrop-blur-md transition hover:bg-background cursor-pointer"
              aria-label="পরবর্তী ছবি"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Image Counter Badge */}
        {allImages.length > 1 && (
          <div className="absolute bottom-4 right-4 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs">
            {selectedIndex + 1} / {allImages.length}
          </div>
        )}
      </div>

      {/* Thumbnails Row */}
      {allImages.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-2">
          {allImages.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setSelectedIndex(idx);
                setImageError(false);
              }}
              className={`relative h-20 w-20 flex-shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition-all duration-200 ${
                selectedIndex === idx
                  ? "border-secondary ring-2 ring-secondary/30 scale-102"
                  : "border-border/70 opacity-60 hover:opacity-100 hover:border-muted-foreground"
              }`}
            >
              <Image
                src={img}
                alt={`${name} thumbnail ${idx + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
