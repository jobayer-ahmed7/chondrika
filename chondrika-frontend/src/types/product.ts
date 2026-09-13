export interface IProduct {
  _id: string;
  name: string;
  category: "katan-silk" | "half-silk" | string;
  price: number;
  discountPrice?: number;
  description: string;
  comboIncludes: string[];
  colorName: string;
  mainImage: string;
  images: string[];
  stock: number;
  isAvailable: boolean;
  isActive: boolean;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductsApiResponse {
  success: boolean;
  data: IProduct[];
  message?: string;
}

export interface ProductApiResponse {
  success: boolean;
  data: IProduct;
  message?: string;
}

export interface CartItem {
  product: IProduct;
  quantity: number;
}

