import { IOrder } from './order.interface';
import Order from './order.model';
import { CouponService } from '../coupon/coupon.service';

const generateOrderId = (): string => {
  const datePart = Date.now().toString().slice(-6);
  const randomPart = Math.floor(10 + Math.random() * 90);
  return `CHN-${datePart}${randomPart}`;
};

const getAllOrdersFromDB = async () => {
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .select('-fbp -fbc -eventSourceUrl')
    .lean();
  return orders;
};

const getOrderByOrderIdFromDB = async (orderId: string) => {
  const order = await Order.findOne({ orderId }).lean();
  return order;
};

const createOrderIntoDB = async (orderData: Partial<IOrder>) => {
  // 1. Generate human-readable unique orderId if not provided
  if (!orderData.orderId) {
    orderData.orderId = generateOrderId();
  }

  // 2. Compute delivery charge based on district if not explicitly provided
  const zilaLower = (orderData.customer?.zila || '').toLowerCase();
  const isLowDeliveryDistrict =
    zilaLower.includes('dhaka') ||
    orderData.customer?.zila?.includes('ঢাকা') ||
    zilaLower.includes('sirajganj') ||
    orderData.customer?.zila?.includes('সিরাজগঞ্জ');
  const defaultDeliveryCharge = isLowDeliveryDistrict ? 80 : 135;
  const deliveryCharge =
    typeof orderData.deliveryCharge === 'number'
      ? orderData.deliveryCharge
      : defaultDeliveryCharge;

  // 3. Calculate subtotal if missing
  const subtotal =
    typeof orderData.subtotal === 'number'
      ? orderData.subtotal
      : (orderData.items || []).reduce(
          (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
          0
        );

  // 4. Atomically validate and claim coupon code if provided
  let calculatedDiscount = 0;
  let appliedCouponCode: string | undefined = undefined;

  if (orderData.couponCode) {
    const couponValidation = await CouponService.applyAndIncrementCoupon(
      orderData.couponCode,
      subtotal
    );

    if (couponValidation.isValid && typeof couponValidation.discountAmount === 'number') {
      calculatedDiscount = couponValidation.discountAmount;
      appliedCouponCode = couponValidation.coupon?.code || orderData.couponCode.trim().toUpperCase();
    }
  }

  const discountAmount =
    calculatedDiscount > 0
      ? calculatedDiscount
      : typeof orderData.discountAmount === 'number'
      ? orderData.discountAmount
      : 0;

  const total = Math.max(0, subtotal - discountAmount) + deliveryCharge;

  const finalOrderData = {
    ...orderData,
    deliveryCharge,
    subtotal,
    discountAmount,
    couponCode: appliedCouponCode || null,
    total,
    paymentMethod: orderData.paymentMethod || 'COD',
    paymentStatus: orderData.paymentStatus || 'pending',
    deliveryStatus: orderData.deliveryStatus || 'pending',
  };

  try {
    const newOrder = await Order.create(finalOrderData);
    return newOrder;
  } catch (err) {
    if (appliedCouponCode) {
      await CouponService.rollbackCouponUsage(appliedCouponCode).catch(() => {});
    }
    throw err;
  }
};

const getMyOrdersFromDB = async (userId: string) => {
  const orders = await Order.find({ user: userId })
    .sort({ createdAt: -1 })
    .lean();
  return orders;
};

const updateOrderStatusIntoDB = async (
  identifier: string,
  deliveryStatus: string,
  paymentStatus?: string,
) => {
  const updatePayload: Record<string, string> = { deliveryStatus };
  if (paymentStatus) {
    updatePayload.paymentStatus = paymentStatus;
  }

  // Support both human-readable orderId (e.g. CHN-...) and MongoDB _id
  if (identifier.startsWith('CHN-')) {
    const order = await Order.findOneAndUpdate({ orderId: identifier }, updatePayload, {
      returnDocument: 'after',
      runValidators: true,
    }).lean();
    return order;
  }

  const order = await Order.findByIdAndUpdate(identifier, updatePayload, {
    new: true,
    runValidators: true,
  }).lean();
  return order;
};

const deleteOrderFromDB = async (identifier: string) => {
  if (identifier.startsWith('CHN-')) {
    const order = await Order.findOneAndDelete({ orderId: identifier }).lean();
    return order;
  }

  const order = await Order.findByIdAndDelete(identifier).lean();
  return order;
};

export const OrderService = {
  getAllOrdersFromDB,
  getOrderByOrderIdFromDB,
  getMyOrdersFromDB,
  createOrderIntoDB,
  updateOrderStatusIntoDB,
  deleteOrderFromDB,
};