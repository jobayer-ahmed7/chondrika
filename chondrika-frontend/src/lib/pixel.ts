import { IProduct } from "@/types/product";
import { IOrderData } from "@/types/order";

declare global {
  interface Window {
    fbq?: (
      action: string,
      event: string,
      params?: Record<string, unknown>,
      options?: { eventID?: string }
    ) => void;
    _fbq?: unknown;
  }
}

/**
 * Safe helper to trigger Meta Pixel (fbq) tracking
 */
export function fbqTrack(
  eventName: string,
  params?: Record<string, unknown>,
  options?: { eventID?: string }
) {
  if (typeof window === "undefined" || !window.fbq) return;
  if (window.location.pathname.startsWith("/admin")) return;

  if (options?.eventID) {
    window.fbq("track", eventName, params, options);
  } else if (params) {
    window.fbq("track", eventName, params);
  } else {
    window.fbq("track", eventName);
  }
}

/**
 * Get the effective selling price of a product (discounted if available)
 */
export function getProductEffectivePrice(product: IProduct): number {
  if (
    product.discountPrice &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
  ) {
    return product.discountPrice;
  }
  return product.price;
}

/**
 * Tracks ViewContent when a customer opens a product details page
 */
export function trackViewContent(product: IProduct) {
  const effectivePrice = getProductEffectivePrice(product);

  fbqTrack("ViewContent", {
    content_name: product.name,
    content_ids: [product._id],
    content_type: "product",
    content_category: product.category,
    value: effectivePrice,
    currency: "BDT",
  });
}

/**
 * Tracks AddToCart when a customer adds a saree combo to their cart
 */
export function trackAddToCart(product: IProduct, quantity: number = 1) {
  const effectivePrice = getProductEffectivePrice(product);
  const totalValue = effectivePrice * quantity;

  fbqTrack("AddToCart", {
    content_name: product.name,
    content_ids: [product._id],
    content_type: "product",
    content_category: product.category,
    value: totalValue,
    currency: "BDT",
  });
}

/**
 * Tracks InitiateCheckout when a customer enters the checkout page
 */
export function trackInitiateCheckout(
  items: { product: IProduct; quantity: number }[],
  subtotal: number
) {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const contentIds = items.map((item) => item.product._id);

  fbqTrack("InitiateCheckout", {
    content_ids: contentIds,
    content_type: "product",
    value: subtotal,
    currency: "BDT",
    num_items: totalItems,
  });
}

/**
 * Tracks Purchase event on order completion
 * IMPORTANT: Sends eventID matching orderId for Meta Pixel / CAPI Deduplication
 */
export function trackPurchase(order: IOrderData) {
  if (!order || !order.orderId) return;

  const contentIds = (order.items || []).map((item) => {
    return typeof item.product === "object" && item.product?._id
      ? item.product._id
      : String(item.product || "");
  });

  const totalQuantity = (order.items || []).reduce(
    (sum, item) => sum + (item.quantity || 1),
    0
  );

  const rawValue =
    typeof order.total === "number"
      ? order.total
      : Number(order.total) ||
        (Number(order.subtotal) || 0) +
          (Number(order.deliveryCharge) || 0) -
          (Number(order.discountAmount) || 0);

  const finalValue = Math.max(0, isNaN(rawValue) ? 0 : rawValue);

  fbqTrack(
    "Purchase",
    {
      content_ids: contentIds,
      content_type: "product",
      value: finalValue,
      currency: "BDT",
      num_items: totalQuantity,
    },
    { eventID: order.orderId } // Meta Deduplication Key
  );
}

/**
 * Helper to get _fbp (Facebook browser cookie)
 */
export function getFbpCookie(): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(/(?:^|;\s*)_fbp=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : undefined;
}

/**
 * Helper to get _fbc (Facebook click identifier cookie / fbclid)
 */
export function getFbcCookie(): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(/(?:^|;\s*)_fbc=([^;]*)/);
  if (match) return decodeURIComponent(match[1]);

  // Fallback: check fbclid parameter in URL
  if (typeof window !== "undefined") {
    const urlParams = new URLSearchParams(window.location.search);
    const fbclid = urlParams.get("fbclid");
    if (fbclid) {
      return `fb.1.${Date.now()}.${fbclid}`;
    }
  }

  return undefined;
}
