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

// ─── Route Exclusion ────────────────────────────────────────────────

/**
 * Returns true if the current route should NOT fire any pixel events.
 * Excludes all admin and customer dashboard routes.
 */
function isExcludedRoute(): boolean {
  if (typeof window === "undefined") return true;
  const path = window.location.pathname;
  return path.startsWith("/admin") || path.startsWith("/customer");
}

// ─── Event ID Generation ────────────────────────────────────────────

/**
 * Generates a unique event ID for Pixel ↔ CAPI deduplication.
 * Format: prefix-randomhex (e.g., "vc-a1b2c3d4e5f6")
 */
export function generateEventId(prefix: string): string {
  const random =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}-${random}`;
}

// ─── Cookie Helpers ─────────────────────────────────────────────────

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

// ─── CAPI Proxy ─────────────────────────────────────────────────────

/**
 * Sends event data to the Next.js CAPI proxy endpoint.
 * Fire-and-forget: failures are silently ignored (Pixel is primary).
 */
function sendToCapi(
  eventName: string,
  eventId: string,
  customData?: Record<string, unknown>,
  userData?: Record<string, unknown>
): void {
  if (typeof window === "undefined") return;

  try {
    const payload: Record<string, unknown> = {
      event_name: eventName,
      event_id: eventId,
      event_time: Math.floor(Date.now() / 1000),
      event_source_url: window.location.href,
      action_source: "website",
      fbp: getFbpCookie(),
      fbc: getFbcCookie(),
    };

    if (customData) {
      payload.custom_data = customData;
    }
    if (userData) {
      payload.user_data = userData;
    }

    fetch("/api/meta-capi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true, // Survives page navigation
    }).catch(() => {}); // Silent fail
  } catch {
    // Silent fail — Pixel is the primary tracking method
  }
}

// ─── Core Pixel Helper ──────────────────────────────────────────────

/**
 * Safe helper to trigger Meta Pixel (fbq) tracking.
 * Respects route exclusions and supports eventID for deduplication.
 */
export function fbqTrack(
  eventName: string,
  params?: Record<string, unknown>,
  options?: { eventID?: string }
): void {
  if (typeof window === "undefined" || !window.fbq) return;
  if (isExcludedRoute()) return;

  if (options?.eventID) {
    window.fbq("track", eventName, params, options);
  } else if (params) {
    window.fbq("track", eventName, params);
  } else {
    window.fbq("track", eventName);
  }
}

// ─── Price Helper ───────────────────────────────────────────────────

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

// ─── Event: ViewContent ─────────────────────────────────────────────

/**
 * Tracks ViewContent when a customer opens a product details page.
 * Fires both Pixel (browser) and CAPI (server) with shared event_id.
 */
export function trackViewContent(product: IProduct): void {
  if (isExcludedRoute()) return;

  const effectivePrice = getProductEffectivePrice(product);
  const eventId = generateEventId("vc");

  const params = {
    content_name: product.name,
    content_ids: [product._id],
    content_type: "product",
    content_category: product.category,
    value: effectivePrice,
    currency: "BDT",
    contents: [
      {
        id: product._id,
        quantity: 1,
        item_price: effectivePrice,
      },
    ],
  };

  fbqTrack("ViewContent", params, { eventID: eventId });

  sendToCapi("ViewContent", eventId, {
    value: effectivePrice,
    currency: "BDT",
    content_ids: [product._id],
    content_type: "product",
    content_name: product.name,
    content_category: product.category,
    contents: [
      { id: product._id, quantity: 1, item_price: effectivePrice },
    ],
  });
}

// ─── Event: AddToCart ───────────────────────────────────────────────

/**
 * Tracks AddToCart when a customer adds a saree combo to their cart.
 * Fires both Pixel (browser) and CAPI (server) with shared event_id.
 */
export function trackAddToCart(product: IProduct, quantity: number = 1): void {
  if (isExcludedRoute()) return;

  const effectivePrice = getProductEffectivePrice(product);
  const totalValue = effectivePrice * quantity;
  const eventId = generateEventId("atc");

  const params = {
    content_name: product.name,
    content_ids: [product._id],
    content_type: "product",
    content_category: product.category,
    value: totalValue,
    currency: "BDT",
    contents: [
      {
        id: product._id,
        quantity: quantity,
        item_price: effectivePrice,
      },
    ],
  };

  fbqTrack("AddToCart", params, { eventID: eventId });

  sendToCapi("AddToCart", eventId, {
    value: totalValue,
    currency: "BDT",
    content_ids: [product._id],
    content_type: "product",
    content_name: product.name,
    content_category: product.category,
    num_items: quantity,
    contents: [
      { id: product._id, quantity: quantity, item_price: effectivePrice },
    ],
  });
}

// ─── Event: InitiateCheckout ────────────────────────────────────────

/**
 * Tracks InitiateCheckout when a customer enters the checkout page.
 * Fires both Pixel (browser) and CAPI (server) with shared event_id.
 */
export function trackInitiateCheckout(
  items: { product: IProduct; quantity: number }[],
  subtotal: number
): void {
  if (isExcludedRoute()) return;

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const contentIds = items.map((item) => item.product._id);
  const eventId = generateEventId("ic");

  const contentsArray = items.map((item) => ({
    id: item.product._id,
    quantity: item.quantity,
    item_price: getProductEffectivePrice(item.product),
  }));

  const params = {
    content_ids: contentIds,
    content_type: "product",
    value: subtotal,
    currency: "BDT",
    num_items: totalItems,
    contents: contentsArray,
  };

  fbqTrack("InitiateCheckout", params, { eventID: eventId });

  sendToCapi("InitiateCheckout", eventId, {
    value: subtotal,
    currency: "BDT",
    content_ids: contentIds,
    content_type: "product",
    num_items: totalItems,
    contents: contentsArray,
  });
}

// ─── Event: Purchase ────────────────────────────────────────────────

/**
 * Tracks Purchase event on order completion.
 * IMPORTANT: Sends eventID matching orderId for Meta Pixel / CAPI Deduplication.
 * Note: CAPI Purchase is already sent from the backend on order creation.
 * This only fires the browser-side Pixel event.
 */
export function trackPurchase(order: IOrderData): void {
  if (isExcludedRoute()) return;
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

  const contentsArray = (order.items || []).map((item) => ({
    id:
      typeof item.product === "object" && item.product?._id
        ? item.product._id
        : String(item.product || ""),
    quantity: item.quantity || 1,
    item_price: item.price || 0,
  }));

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
      contents: contentsArray,
    },
    { eventID: order.orderId } // Meta Deduplication Key — matches backend CAPI event_id
  );
}

// ─── Event: Contact ─────────────────────────────────────────────────

/**
 * Tracks Contact event when a customer clicks a WhatsApp or messaging link.
 * Fires both Pixel (browser) and CAPI (server) with shared event_id.
 */
export function trackContact(method: string = "whatsapp"): void {
  if (isExcludedRoute()) return;

  const eventId = generateEventId("ct");

  fbqTrack("Contact", { contact_method: method }, { eventID: eventId });

  sendToCapi("Contact", eventId, { contact_method: method });
}
