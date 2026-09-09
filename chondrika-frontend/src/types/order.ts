export interface ICustomerInfo {
  name: string;
  phone: string;
  zila: string;
  thana: string;
  address: string;
}

export interface IOrderItemPayload {
  product: string; // Product ObjectId
  quantity: number;
  price: number;
  name?: string;
  image?: string;
}

export interface ICreateOrderPayload {
  user?: string;
  customer: ICustomerInfo;
  items: IOrderItemPayload[];
  subtotal: number;
  discountAmount?: number;
  couponCode?: string;
  deliveryCharge: number;
  total: number;
  paymentMethod: 'COD';
  website?: string; // Honeypot field
  fbp?: string; // Meta Facebook Browser Cookie
  fbc?: string; // Meta Facebook Click ID
  eventSourceUrl?: string; // Meta Event Source URL
}


export interface IOrderItemDetail {
  product: string | { _id: string; name: string; mainImage?: string; price?: number };
  quantity: number;
  price: number;
  name?: string;
  image?: string;
}

export interface IOrderData {
  _id: string;
  orderId: string;
  user?: string;
  customer: ICustomerInfo;
  items: IOrderItemDetail[];
  subtotal: number;
  discountAmount?: number;
  couponCode?: string;
  deliveryCharge: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  deliveryStatus: 'pending' | 'shipped' | 'delivered' | 'cancelled' | string;
  createdAt: string;
  updatedAt?: string;
}

export interface IOrderResponse {
  success: boolean;
  message: string;
  data?: IOrderData;
}

export interface IMyOrdersResponse {
  success: boolean;
  message?: string;
  data?: IOrderData[];
}
