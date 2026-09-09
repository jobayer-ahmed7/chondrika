import {
  FacebookAdsApi,
  ServerEvent,
  EventRequest,
  UserData,
  CustomData,
  Content,
} from 'facebook-nodejs-business-sdk';
import config from '../../config';
import { IOrder } from './order.interface';

/**
 * Normalizes Bangladeshi phone numbers to international format 8801XXXXXXXXX
 */
function normalizeBangladeshiPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('01') && digits.length === 11) {
    return `88${digits}`;
  }
  if (digits.startsWith('8801') && digits.length === 13) {
    return digits;
  }
  return digits;
}

/**
 * Normalizes City / Zila string (e.g., "ঢাকা (Dhaka)" -> "Dhaka")
 */
function normalizeCity(zila: string): string {
  const match = zila.match(/\(([^)]+)\)/);
  const city = match && match[1] ? match[1].trim() : zila.trim();
  return city;
}

/**
 * Splits customer full name into first name and last name
 */
function splitCustomerName(fullName: string): { firstName: string; lastName?: string | undefined } {
  const parts = fullName.trim().split(/\s+/);
  const firstName = parts[0] || fullName.trim();
  const lastName = parts.length > 1 ? parts.slice(1).join(' ') : undefined;
  return { firstName, lastName };
}

export interface ICapiContext {
  clientIp?: string | undefined;
  clientUserAgent?: string | undefined;
  userEmail?: string | undefined;
  eventSourceUrl?: string | undefined;
}

export const CapiService = {
  /**
   * Dispatches a server-side Purchase event to Meta Conversions API (CAPI)
   * Deduplicated with browser pixel using order.orderId as event_id
   */
  async sendMetaPurchaseEvent(
    order: IOrder,
    context?: ICapiContext,
  ): Promise<void> {
    const pixelId = config.meta_pixel_id;
    const accessToken = config.meta_capi_access_token;

    if (!pixelId || !accessToken) {
      console.warn(
        '[Meta CAPI] ⚠️ META_PIXEL_ID or META_CAPI_ACCESS_TOKEN is missing in environment variables. Server-side Purchase event skipped.',
      );
      return;
    }

    try {
      // Initialize Meta Ads API instance
      FacebookAdsApi.init(accessToken);

      // 1. Build User Data with standard Meta customer match keys
      const userData = new UserData();

      // Normalize & attach Phone Number
      if (order.customer?.phone) {
        const normalizedPhone = normalizeBangladeshiPhone(order.customer.phone);
        userData.setPhone(normalizedPhone);
      }

      // Customer Name
      if (order.customer?.name) {
        const { firstName, lastName } = splitCustomerName(order.customer.name);
        userData.setFirstName(firstName);
        if (lastName) {
          userData.setLastName(lastName);
        }
      }

      // City / District & Country
      if (order.customer?.zila) {
        userData.setCity(normalizeCity(order.customer.zila));
      }
      userData.setCountry('bd');

      // Email (if available)
      if (context?.userEmail) {
        userData.setEmail(context.userEmail);
      }

      // External User ID (MongoDB customer ID)
      if (order.user) {
        userData.setExternalId(String(order.user));
      }

      // Technical Browser & Network Parameters (Unhashed)
      if (context?.clientIp) {
        userData.setClientIpAddress(context.clientIp);
      }
      if (context?.clientUserAgent) {
        userData.setClientUserAgent(context.clientUserAgent);
      }
      if (order.fbp) {
        userData.setFbp(order.fbp);
      }
      if (order.fbc) {
        userData.setFbc(order.fbc);
      }

      const orderIdentifier = order.orderId || String(order._id || '');

      // 2. Build Itemized Content & Custom Data
      const contents = (order.items || []).map((item) => {
        const contentItem = new Content();
        contentItem.setId(String(item.product));
        contentItem.setQuantity(item.quantity || 1);
        contentItem.setItemPrice(item.price || 0);
        if (item.name) {
          contentItem.setTitle(item.name);
        }
        contentItem.setCategory('Saree');
        return contentItem;
      });

      const customData = new CustomData();
      customData.setCurrency('BDT');
      customData.setValue(order.total);
      customData.setContentType('product');
      if (orderIdentifier) {
        customData.setOrderId(orderIdentifier);
      }
      customData.setContents(contents);
      customData.setNumItems(
        (order.items || []).reduce((sum, item) => sum + (item.quantity || 1), 0),
      );

      // 3. Build Server Event
      const serverEvent = new ServerEvent();
      serverEvent.setEventName('Purchase');
      serverEvent.setEventTime(Math.floor(Date.now() / 1000));
      if (orderIdentifier) {
        serverEvent.setEventId(orderIdentifier); // Meta Deduplication Key matching browser Pixel
      }
      serverEvent.setActionSource('website');
      serverEvent.setUserData(userData);
      serverEvent.setCustomData(customData);

      const sourceUrl =
        context?.eventSourceUrl ||
        (config.frontendUrl ? `${config.frontendUrl}/checkout` : undefined);
      if (sourceUrl) {
        serverEvent.setEventSourceUrl(sourceUrl);
      }

      // 4. Create and Dispatch Event Request
      const eventRequest = new EventRequest(accessToken, pixelId);
      eventRequest.setEvents([serverEvent]);

      const testCode = config.meta_test_event_code ? config.meta_test_event_code.trim() : undefined;
      if (testCode) {
        eventRequest.setTestEventCode(testCode);
      }

      if (config.nodeEnv !== 'production' || testCode) {
        console.log(
          `[Meta CAPI] 🚀 Dispatching Purchase event for order ${orderIdentifier} (TestCode: ${testCode || 'None'})...`,
        );
      }

      const response = await eventRequest.execute();
      const eventsReceived =
        response.events_received ??
        (response as unknown as { _events_received?: number })._events_received ??
        1;

      if (config.nodeEnv !== 'production' || testCode) {
        console.log(
          `[Meta CAPI] ✅ Purchase event sent successfully for ${orderIdentifier}. Events received by Meta: ${eventsReceived}`,
        );
      }


    } catch (error) {
      console.error('[Meta CAPI] ❌ Error dispatching Purchase event to Meta:', error);
    }
  },
};
