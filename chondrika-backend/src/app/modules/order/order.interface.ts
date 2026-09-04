import { ObjectId } from 'mongoose';
import { DeliveryStatus, PaymentMethods, PaymentStatuses } from './order.constant';

export interface IOrderItem {
  product: ObjectId | string;
  quantity: number;
  price: number;
  name?: string;
  image?: string;
}

export interface ICustomer {
  name: string;
  phone: string;
  zila: string;
  thana: string;
  address: string;
}

export interface IOrder {
  _id?: ObjectId;
  orderId?: string; // e.g. CHN-123456
  user?: ObjectId | string | null;
  customer: ICustomer;
  items: IOrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: (typeof PaymentMethods)[number];
  paymentStatus: (typeof PaymentStatuses)[number];
  deliveryStatus: (typeof DeliveryStatus)[number];
  fbp?: string;
  fbc?: string;
  createdAt?: Date;
  updatedAt?: Date;
}
