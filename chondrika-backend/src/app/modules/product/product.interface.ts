import { Types } from "mongoose";
import { productCategories } from "./product.constant";


export interface IProduct {
  _id: Types.ObjectId; 
  name: string;                       // e.g. "অফ-হোয়াইট হাফ সিল্ক শড়ি কম্বো"
  category: typeof productCategories[number];  // "katan-silk" | "half-silk"
  price: number;                      // 1350 or 1450
  discountPrice?: number;             // discounted price e.g. 1150 (optional)
  description: string;                // combo contents, Bengali, plain text
  comboIncludes: string[];            // ["ম্যাচিং ব্লাউজ পিস", "ভেলভেট চুড়ি", ...]
  colorName: string;                  // e.g. "অফ-হোয়াইট" — descriptive only, not a selector
  mainImage: string;                  // catalog/grid thumbnail (usually images[0])
  images: string[];                   // all photos for this specific listing
  stock: number;
  isAvailable: boolean;
  isActive: boolean;
  sortOrder?: number;
  createdAt: Date;
  updatedAt: Date;
}