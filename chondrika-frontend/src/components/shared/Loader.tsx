"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

interface LoaderProps {
  /**
   * Predefined size presets or a custom numeric dimension in pixels
   * @default "md"
   */
  size?: "sm" | "md" | "lg" | "xl" | number;
  /**
   * Whether to display as a full-screen fixed overlay (ideal for route transitions & Suspense boundaries)
   * @default false
   */
  fullScreen?: boolean;
  /**
   * Optional loading caption text displayed below the logo
   * @example "লোড হচ্ছে..."
   */
  text?: string;
  /**
   * Optional extra CSS classes for the outer wrapper container
   */
  className?: string;
  /**
   * Whether to include a soft blurred backdrop in fullScreen mode
   * @default true
   */
  blurBackground?: boolean;
}

const sizeMap = {
  sm: {
    container: "w-16 h-16",
    image: 40,
    ring: "w-14 h-14",
    text: "text-[11px]",
  },
  md: {
    container: "w-24 h-24",
    image: 60,
    ring: "w-20 h-20",
    text: "text-xs",
  },
  lg: {
    container: "w-32 h-32",
    image: 80,
    ring: "w-28 h-28",
    text: "text-sm",
  },
  xl: {
    container: "w-44 h-44",
    image: 110,
    ring: "w-38 h-38",
    text: "text-base",
  },
};

export default function Loader({
  size = "md",
  fullScreen = false,
  text,
  className,
  blurBackground = true,
}: LoaderProps) {
  const isCustomSize = typeof size === "number";
  const preset = isCustomSize ? sizeMap.md : sizeMap[size];
  const imageDimension = isCustomSize ? size : preset.image;

  const content = (
    <div className={cn("flex flex-col items-center justify-center gap-3 select-none", className)}>
      {/* Animated Logo Container */}
      <div className={cn("relative flex items-center justify-center", !isCustomSize && preset.container)}>
        {/* Soft Glowing Pulsing Ambient Halo */}
        <div className="absolute inset-0 rounded-full bg-secondary/25 blur-xl animate-pulse" />

        {/* Elegant Animated Outer Spinner Ring */}
        <div
          className={cn(
            "absolute rounded-full border-2 border-transparent border-t-primary border-r-secondary/60 animate-spin",
            !isCustomSize && preset.ring
          )}
          style={{
            animationDuration: "1.6s",
            ...(isCustomSize ? { width: size * 1.25, height: size * 1.25 } : {}),
          }}
        />

        {/* Concentric Subtle Counter-Rotating Accent Ring */}
        <div
          className={cn(
            "absolute rounded-full border border-transparent border-b-secondary/40 border-l-primary/30 animate-spin",
            !isCustomSize && preset.ring
          )}
          style={{
            animationDuration: "2.8s",
            animationDirection: "reverse",
            ...(isCustomSize ? { width: size * 1.4, height: size * 1.4 } : {}),
          }}
        />

        {/* Center Logo with Breathing Animation */}
        <div className="relative z-10 flex items-center justify-center p-2 rounded-full bg-background/80 backdrop-blur-xs shadow-md ring-1 ring-border/60 transition-transform duration-700 animate-pulse">
          <Image
            src="/logo.png"
            alt="Chondrika Logo"
            width={imageDimension}
            height={imageDimension}
            className="object-contain drop-shadow-xs rounded-full"
            priority
          />
        </div>
      </div>

      {/* Optional Caption Text with Shimmering Dots */}
      {text && (
        <div className="flex items-center gap-1.5 text-muted-foreground font-medium text-center animate-pulse mt-1">
          <span className={cn(preset.text, "font-serif tracking-wide text-foreground/80")}>
            {text}
          </span>
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div
        className={cn(
          "fixed inset-0 z-50 flex items-center justify-center bg-background/80",
          blurBackground && "backdrop-blur-md"
        )}
      >
        {content}
      </div>
    );
  }

  return content;
}