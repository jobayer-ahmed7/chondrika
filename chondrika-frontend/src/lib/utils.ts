import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const bnDigits: { [key: string]: string } = {
  "0": "০",
  "1": "১",
  "2": "২",
  "3": "৩",
  "4": "৪",
  "5": "৫",
  "6": "৬",
  "7": "৭",
  "8": "৮",
  "9": "৯",
};

export function toBengaliNumber(num: number | string): string {
  const formatted = typeof num === "number" ? num.toLocaleString("en-US") : num;
  return formatted.replace(/[0-9]/g, (w) => bnDigits[w] || w);
}

export function formatPriceBDT(price: number): string {
  return `৳${toBengaliNumber(price)}`;
}

export function getCategoryLabel(category: string): string {
  switch (category) {
    case "katan-silk":
      return "কাতান";
    case "half-silk":
      return "হাফ সিল্ক";
    default:
      return category;
  }
}

