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
  customer: ICustomerInfo;
  items: IOrderItemPayload[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: 'COD';
  website?: string; // Honeypot field
}

export interface IOrderResponse {
  success: boolean;
  message: string;
  data?: {
    _id: string;
    orderId: string;
    customer: ICustomerInfo;
    items: Array<{
      product: string | { _id: string; name: string; mainImage?: string };
      quantity: number;
      price: number;
      name?: string;
      image?: string;
    }>;
    subtotal: number;
    deliveryCharge: number;
    total: number;
    paymentMethod: string;
    paymentStatus: string;
    deliveryStatus: string;
    createdAt: string;
  };
}
