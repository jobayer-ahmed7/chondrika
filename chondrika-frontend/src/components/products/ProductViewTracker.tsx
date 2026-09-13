"use client";

import { useEffect } from "react";
import { IProduct } from "@/types/product";
import { trackViewContent } from "@/lib/pixel";

interface ProductViewTrackerProps {
  product: IProduct;
}

export default function ProductViewTracker({ product }: ProductViewTrackerProps) {
  useEffect(() => {
    if (product) {
      trackViewContent(product);
    }
  }, [product]);

  return null;
}
