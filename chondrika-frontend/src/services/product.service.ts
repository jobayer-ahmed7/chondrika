import { IProduct, ProductsApiResponse, ProductApiResponse } from "@/types/product";

const BASE_API_URL =
  process.env.NEXT_PUBLIC_API_URL;

export interface FetchProductsParams {
  category?: string;
  limit?: number;
  exclude?: string;
}

export async function fetchAllProducts(
  params?: FetchProductsParams
): Promise<IProduct[]> {
  try {
    const searchParams = new URLSearchParams();
    if (params?.category) searchParams.set("category", params.category);
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.exclude) searchParams.set("exclude", params.exclude);

    const queryString = searchParams.toString();
    const url = queryString
      ? `${BASE_API_URL}/products?${queryString}`
      : `${BASE_API_URL}/products`;

    const tag = params?.category ? `products-${params.category}` : "products";

    const res = await fetch(url, {
      next: { revalidate: 60, tags: [tag] },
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
      next: { revalidate: 60, tags: [`product-${id}`] },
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

export async function createProduct(
  productData: Partial<IProduct>,
  token?: string
): Promise<ProductApiResponse> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_API_URL}/products`, {
      method: "POST",
      headers,
      body: JSON.stringify(productData),
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error creating product:", error);
    return {
      success: false,
      message: "সার্ভারের সাথে সংযোগ স্থাপন করা সম্ভব হয়নি",
      data: {} as IProduct,
    };
  }
}

export async function updateProduct(
  id: string,
  productData: Partial<IProduct>,
  token?: string
): Promise<ProductApiResponse> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_API_URL}/products/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(productData),
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error updating product:", error);
    return {
      success: false,
      message: "সার্ভারের সাথে সংযোগ স্থাপন করা সম্ভব হয়নি",
      data: {} as IProduct,
    };
  }
}

export async function deleteProduct(
  id: string,
  token?: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_API_URL}/products/${id}`, {
      method: "DELETE",
      headers,
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error deleting product:", error);
    return {
      success: false,
      message: "সার্ভারের সাথে সংযোগ স্থাপন করা সম্ভব হয়নি",
    };
  }
}

export async function reorderProducts(
  items: { id: string; sortOrder: number }[],
  token?: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_API_URL}/products/reorder`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ items }),
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error reordering products:", error);
    return {
      success: false,
      message: "সার্ভারের সাথে সংযোগ স্থাপন করা সম্ভব হয়নি",
    };
  }
}

