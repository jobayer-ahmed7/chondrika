import { ICreateOrderPayload, IOrderResponse, IMyOrdersResponse } from "@/types/order";

const BASE_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

// 1. Order Creation: Supports BOTH non-logged-in guests and logged-in customers
export async function createGuestOrder(
  payload: ICreateOrderPayload,
  token?: string
): Promise<IOrderResponse> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_API_URL}/orders`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      return {
        success: false,
        message: data.message || "অর্ডার সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।",
      };
    }

    return data;
  } catch (error) {
    console.error("Order creation network error:", error);
    return {
      success: false,
      message:
        "সার্ভারের সাথে সংযোগ স্থাপন করা সম্ভব হয়নি। অনুগ্রহ করে ইন্টারনেট কানেকশন চেক করুন।",
    };
  }
}

// 2. Fetch single order details by orderId (public / thank-you page receipt)
export async function fetchOrderById(
  orderId: string
): Promise<IOrderResponse["data"] | null> {
  try {
    const res = await fetch(`${BASE_API_URL}/orders/${orderId}`, {
      cache: "no-store",
    });

    if (!res.ok) {
      return null;
    }

    const data: IOrderResponse = await res.json();
    return data.success && data.data ? data.data : null;
  } catch (error) {
    console.error("Fetch order error:", error);
    return null;
  }
}

// 3. Customer private route: Fetch authenticated customer's orders
export async function fetchMyOrders(
  token?: string
): Promise<IMyOrdersResponse> {
  try {
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_API_URL}/orders/my-orders`, {
      headers,
      cache: "no-store",
      credentials: "include",
    });

    const data: IMyOrdersResponse = await res.json();
    return data;
  } catch (error) {
    console.error("Fetch my orders error:", error);
    return {
      success: false,
      message: "অর্ডার হিস্ট্রি লোড করতে সমস্যা হয়েছে।",
      data: [],
    };
  }
}
