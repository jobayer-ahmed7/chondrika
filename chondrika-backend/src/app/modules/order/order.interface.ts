import { ObjectId } from 'mongoose';
import { DeliveryStatus, PaymentMethods, PaymentStatuses } from './order.constant';

export interface IOrder {
  _id?: ObjectId;
  orderId: string; // e.g. CHN-001
  customer: {
    name: string;
    phone: string;
    address: string;
    district: string;
  };
  items: [
    {
      product: ObjectId;
      quantity: number;
      price: number;
    },
  ];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: (typeof PaymentMethods)[number];
  paymentStatus: (typeof PaymentStatuses)[number];
  deliveryStatus: (typeof DeliveryStatus)[number];
  createdAt: Date;
  updatedAt: Date;
}
