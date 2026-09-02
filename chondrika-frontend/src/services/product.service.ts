import { IProduct, ProductsApiResponse, ProductApiResponse } from "@/types/product";

const BASE_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export async function fetchAllProducts(): Promise<IProduct[]> {
  try {
    const res = await fetch(`${BASE_API_URL}/products`, {
      cache: "no-store",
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
      cache: "no-store",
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

