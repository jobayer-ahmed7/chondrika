import { model, Schema } from 'mongoose';
import { IOrder } from './order.interface';
import { DeliveryStatus, PaymentMethods, PaymentStatuses } from './order.constant';

const OrderSchema = new Schema<IOrder>({
  _id: { type: Schema.Types.ObjectId, auto: true },
  orderId: { type: String, required: true, unique: true },
  customer: {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
  },
  items: [
    {
      product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
      quantity: { type: Number, required: true, min: 1 },
      price: { type: Number, required: true, min: 0 },
    },
  ],
  subtotal: { type: Number, required: true, min: 0 },
  deliveryCharge: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 0 },
  paymentMethod: { type: String, enum: PaymentMethods, required: true },
  paymentStatus: { type: String, enum: PaymentStatuses, required: true },
  deliveryStatus: { type: String, enum: DeliveryStatus, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const Order = model<IOrder>('Order', OrderSchema);

export default Order;
