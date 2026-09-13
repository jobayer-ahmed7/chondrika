import {
  ICoupon,
  ICreateCouponPayload,
  IUpdateCouponPayload,
  IValidateCouponResponse,
} from "@/types/coupon";

const BASE_API_URL = process.env.NEXT_PUBLIC_API_URL;

// 1. Fetch all coupons (Admin)
export async function fetchAllCoupons(
  token?: string
): Promise<{ success: boolean; data: ICoupon[]; message?: string }> {
  try {
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_API_URL}/coupons`, {
      headers,
      cache: "no-store",
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Fetch coupons error:", error);
    return {
      success: false,
      message: "Failed to load coupons",
      data: [],
    };
  }
}

// 2. Create coupon (Admin)
export async function createCoupon(
  payload: ICreateCouponPayload,
  token?: string
): Promise<{ success: boolean; data?: ICoupon; message?: string }> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_API_URL}/coupons`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Create coupon error:", error);
    return {
      success: false,
      message: "Failed to create coupon",
    };
  }
}

// 3. Update coupon (Admin)
export async function updateCoupon(
  id: string,
  payload: IUpdateCouponPayload,
  token?: string
): Promise<{ success: boolean; data?: ICoupon; message?: string }> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_API_URL}/coupons/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Update coupon error:", error);
    return {
      success: false,
      message: "Failed to update coupon",
    };
  }
}

// 4. Delete coupon (Admin)
export async function deleteCoupon(
  id: string,
  token?: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_API_URL}/coupons/${id}`, {
      method: "DELETE",
      headers,
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Delete coupon error:", error);
    return {
      success: false,
      message: "Failed to delete coupon",
    };
  }
}

// 5. Generate random 6-letter alphabetic code (Admin)
export async function generateRandomCouponCode(
  token?: string
): Promise<{ success: boolean; data?: { code: string }; message?: string }> {
  try {
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_API_URL}/coupons/generate-code`, {
      headers,
      cache: "no-store",
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Generate coupon code error:", error);
    return {
      success: false,
      message: "Failed to generate code",
    };
  }
}

// 6. Validate coupon (Customer checkout)
export async function validateCoupon(
  code: string,
  subtotal: number
): Promise<IValidateCouponResponse> {
  try {
    const res = await fetch(`${BASE_API_URL}/coupons/validate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ code, subtotal }),
    });

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Validate coupon error:", error);
    return {
      success: false,
      message: "কুপন যাচাই করতে সমস্যা হয়েছে। ইন্টারনেট চেক করুন।",
    };
  }
}
