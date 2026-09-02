import { ICreateOrderPayload, IOrderResponse } from "@/types/order";

const BASE_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export async function createGuestOrder(
  payload: ICreateOrderPayload
): Promise<IOrderResponse> {
  try {
    const res = await fetch(`${BASE_API_URL}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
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
