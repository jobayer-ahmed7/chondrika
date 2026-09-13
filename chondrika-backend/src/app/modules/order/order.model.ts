import { model, Schema } from 'mongoose';
import { IOrder } from './order.interface';
import { DeliveryStatus, PaymentMethods, PaymentStatuses } from './order.constant';

const OrderSchema = new Schema<IOrder>({
  _id: { type: Schema.Types.ObjectId, auto: true },
  orderId: { type: String, required: true, unique: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  customer: {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    zila: { type: String, required: true, trim: true },
    thana: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
  },
  items: [
    {
      product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
      quantity: { type: Number, required: true, min: 1 },
      price: { type: Number, required: true, min: 0 },
      name: { type: String },
      image: { type: String },
    },
  ],
  subtotal: { type: Number, required: true, min: 0 },
  discountAmount: { type: Number, default: 0, min: 0 },
  couponCode: { type: String, default: null, trim: true },
  deliveryCharge: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 0 },
  paymentMethod: { type: String, enum: PaymentMethods, default: 'COD' },
  paymentStatus: { type: String, enum: PaymentStatuses, default: 'pending' },
  deliveryStatus: { type: String, enum: DeliveryStatus, default: 'pending' },
  fbp: { type: String },
  fbc: { type: String },
  eventSourceUrl: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

OrderSchema.index({ user: 1, createdAt: -1 });
OrderSchema.index({ 'customer.phone': 1, createdAt: -1 });

const Order = model<IOrder>('Order', OrderSchema);

export default Order;
