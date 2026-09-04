import crypto from 'crypto';
import config from '../../config';
import { IOrder } from './order.interface';

/**
 * SHA-256 hash helper for Meta Conversions API
 */
function hashString(val: string): string {
  return crypto
    .createHash('sha256')
    .update(val.trim().toLowerCase())
    .digest('hex');
}

/**
 * Normalizes Bangladeshi phone numbers to international standard 8801XXXXXXXXX and hashes
 */
function normalizeAndHashPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  let normalized = digits;
  if (digits.startsWith('01') && digits.length === 11) {
    normalized = `88${digits}`;
  } else if (digits.startsWith('8801') && digits.length === 13) {
    normalized = digits;
  }
  return hashString(normalized);
}

/**
 * Normalizes City / Zila string and hashes
 */
function normalizeAndHashCity(zila: string): string {
  // If zila format is "ঢাকা (Dhaka)", extract "Dhaka"
  const match = zila.match(/\(([^)]+)\)/);
  const city = (match ? match[1] : zila) || '';
  return hashString(city);
}

export const CapiService = {
  /**
   * Dispatches a server-side Purchase event to Meta Conversions API (CAPI)
   * Deduplicated with browser pixel using order.orderId as event_id
   */
  async sendMetaPurchaseEvent(
    order: IOrder,
    clientIp?: string,
    clientUserAgent?: string,
    userEmail?: string,
  ): Promise<void> {
    const pixelId = config.meta_pixel_id;
    const accessToken = config.meta_capi_access_token;

    if (!pixelId || !accessToken) {
      // CAPI credentials not yet provided in environment - skip silently
      return;
    }

    try {
      const userData: Record<string, unknown> = {
        ph: [normalizeAndHashPhone(order.customer.phone)],
        fn: [hashString(order.customer.name.trim().split(' ')[0] || order.customer.name)],
        ct: [normalizeAndHashCity(order.customer.zila)],
        country: [hashString('bd')],
      };

      if (userEmail) {
        userData.em = [hashString(userEmail)];
      }

      if (clientIp) {
        userData.client_ip_address = clientIp;
      }

      if (clientUserAgent) {
        userData.client_user_agent = clientUserAgent;
      }

      if (order.fbp) {
        userData.fbp = order.fbp;
      }

      if (order.fbc) {
        userData.fbc = order.fbc;
      }

      const contents = order.items.map((item) => ({
        id: String(item.product),
        quantity: item.quantity,
        item_price: item.price,
      }));

      const payload: Record<string, unknown> = {
        data: [
          {
            event_name: 'Purchase',
            event_time: Math.floor(Date.now() / 1000),
            event_id: order.orderId, // Meta Event Deduplication Key
            action_source: 'website',
            user_data: userData,
            custom_data: {
              currency: 'BDT',
              value: order.total,
              content_type: 'product',
              contents,
            },
          },
        ],
      };

      if (config.meta_test_event_code) {
        payload.test_event_code = config.meta_test_event_code;
      }

      const url = `https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${accessToken}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const responseData = await response.json();

      if (!response.ok) {
        console.error('Meta CAPI Purchase Event Error:', responseData);
      }
    } catch (error) {
      console.error('Failed to dispatch Meta CAPI Purchase event:', error);
    }
  },
};
