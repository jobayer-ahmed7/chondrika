import { IProduct, ProductsApiResponse, ProductApiResponse } from "@/types/product";

const BASE_API_URL =
  process.env.NEXT_PUBLIC_API_URL

export async function fetchAllProducts(): Promise<IProduct[]> {
  try {
    const res = await fetch(`${BASE_API_URL}/products`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      console.error(`Failed to fetch products: ${res.status} ${res.statusText}`);
      return [];
    }

    const data: ProductsApiResponse = await res.json();
    return data.success && Array.isArray(data.data) ? data.data : [];
  } catch (error) {
    console.error("Error connecting to products API:", error);
    return [];
  }
}

export async function fetchProductById(id: string): Promise<IProduct | null> {
  try {
    const res = await fetch(`${BASE_API_URL}/products/${id}`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      return null;
    }

    const data: ProductApiResponse = await res.json();
    return data.success && data.data ? data.data : null;
  } catch (error) {
    console.error("Error connecting to product API:", error);
    return null;
  }
}
