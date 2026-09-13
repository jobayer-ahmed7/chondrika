declare module 'facebook-nodejs-business-sdk' {
  export class FacebookAdsApi {
    static init(accessToken: string): FacebookAdsApi;
    static setDebugMode(debug: boolean): void;
  }

  export class Content {
    constructor();
    setId(id: string): this;
    setQuantity(quantity: number): this;
    setItemPrice(itemPrice: number): this;
    setTitle(title: string): this;
    setDescription(description: string): this;
    setBrand(brand: string): this;
    setCategory(category: string): this;
    setDeliveryCategory(deliveryCategory: string): this;
    normalize(): Record<string, unknown>;
  }

  export class CustomData {
    constructor();
    setValue(value: number): this;
    setCurrency(currency: string): this;
    setContentName(contentName: string): this;
    setContentCategory(contentCategory: string): this;
    setContentIds(contentIds: string[]): this;
    setContents(contents: Content[]): this;
    setContentType(contentType: string): this;
    setOrderId(orderId: string): this;
    setPredictedLtv(predictedLtv: number): this;
    setNumItems(numItems: number): this;
    normalize(): Record<string, unknown>;
  }

  export class UserData {
    constructor();
    setEmail(email: string): this;
    setEmails(emails: string[]): this;
    setPhone(phone: string): this;
    setPhones(phones: string[]): this;
    setFirstName(firstName: string): this;
    setLastName(lastName: string): this;
    setCity(city: string): this;
    setState(state: string): this;
    setZip(zip: string): this;
    setCountry(country: string): this;
    setExternalId(externalId: string): this;
    setClientIpAddress(clientIpAddress: string): this;
    setClientUserAgent(clientUserAgent: string): this;
    setFbc(fbc: string): this;
    setFbp(fbp: string): this;
    normalize(): Record<string, unknown>;
  }

  export class ServerEvent {
    constructor();
    setEventName(eventName: string): this;
    setEventTime(eventTime: number): this;
    setEventId(eventId: string): this;
    setEventSourceUrl(eventSourceUrl: string): this;
    setActionSource(actionSource: string): this;
    setUserData(userData: UserData): this;
    setCustomData(customData: CustomData): this;
    normalize(): Record<string, unknown>;
  }

  export class EventRequest {
    constructor(accessToken: string, pixelId: string);
    setEvents(events: ServerEvent[]): this;
    setTestEventCode(testEventCode: string): this;
    setPartnerAgent(partnerAgent: string): this;
    setNamespaceId(namespaceId: string): this;
    execute(): Promise<{
      events_received?: number;
      messages?: string[];
      fbtrace_id?: string;
      [key: string]: unknown;
    }>;
  }
}
