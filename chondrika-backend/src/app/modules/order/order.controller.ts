import { Request, Response } from 'express';
import { OrderService } from './order.service';
import { CapiService } from './capi.service';

const getAllOrders = async (_req: Request, res: Response): Promise<void> => {
  try {
    const orders = await OrderService.getAllOrdersFromDB();
    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(500).json({
      success: false,
      message: err.message || 'অর্ডার লিস্ট লোড করতে সমস্যা হয়েছে',
    });
  }
};

const getOrderByOrderId = async (req: Request, res: Response): Promise<void> => {
  try {
    const orderId = String(req.params.orderId || '');
    const order = await OrderService.getOrderByOrderIdFromDB(orderId);
    if (!order) {
      res.status(404).json({
        success: false,
        message: 'অর্ডারটি পাওয়া যায়নি',
      });
      return;
    }
    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(500).json({
      success: false,
      message: err.message || 'অর্ডারের তথ্য আনতে ব্যর্থ হয়েছে',
    });
  }
};

// Customer-specific private route: fetch all orders belonging to authenticated customer
const getMyOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'অননুমোদিত অ্যাক্সেস! অনুগ্রহ করে লগইন করুন।',
      });
      return;
    }

    const orders = await OrderService.getMyOrdersFromDB(userId);
    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(500).json({
      success: false,
      message: err.message || 'অর্ডার হিস্ট্রি লোড করতে সমস্যা হয়েছে',
    });
  }
};

const createOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const orderData = req.body;

    // If user is authenticated, link their account to the order
    if (req.user?.id && !orderData.user) {
      orderData.user = req.user.id;
    }

    const newOrder = await OrderService.createOrderIntoDB(orderData);

    // Asynchronously dispatch Meta Conversions API (CAPI) event with deduplication event_id
    const clientIp =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.ip;
    const clientUserAgent = req.headers['user-agent'];
    const userEmail = req.user?.email || undefined;
    const eventSourceUrl =
      orderData.eventSourceUrl ||
      (req.headers.referer as string) ||
      (req.headers.origin as string) ||
      undefined;


    CapiService.sendMetaPurchaseEvent(newOrder, {
      clientIp,
      clientUserAgent,
      userEmail,
      eventSourceUrl,
    }).catch((err) => {
      console.error('CAPI Dispatch Error:', err);
    });

    res.status(201).json({
      success: true,
      message: 'আপনার অর্ডারটি সফলভাবে সম্পন্ন হয়েছে!',
      data: newOrder,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(500).json({
      success: false,
      message: err.message || 'অর্ডারটি তৈরি করা সম্ভব হয়নি',
    });
  }
};

const updateOrderStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { deliveryStatus, paymentStatus } = req.body;

    if (!deliveryStatus) {
      res.status(400).json({
        success: false,
        message: 'ডেলিভারি স্ট্যাটাস প্রদান করা আবশ্যক',
      });
      return;
    }

    const updatedOrder = await OrderService.updateOrderStatusIntoDB(
      id as string,
      deliveryStatus,
      paymentStatus,
    );

    if (!updatedOrder) {
      res.status(404).json({
        success: false,
        message: 'অর্ডারটি পাওয়া যায়নি',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'অর্ডারের স্ট্যাটাস সফলভাবে আপডেট করা হয়েছে',
      data: updatedOrder,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(500).json({
      success: false,
      message: err.message || 'অর্ডার স্ট্যাটাস আপডেট করতে সমস্যা হয়েছে',
    });
  }
};

const deleteOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const deletedOrder = await OrderService.deleteOrderFromDB(id as string);

    if (!deletedOrder) {
      res.status(404).json({
        success: false,
        message: 'অর্ডারটি পাওয়া যায়নি',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'অর্ডারটি সফলভাবে মুছে ফেলা হয়েছে',
      data: deletedOrder,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(500).json({
      success: false,
      message: err.message || 'অর্ডার মুছে ফেলতে সমস্যা হয়েছে',
    });
  }
};

export const OrderController = {
  getAllOrders,
  getOrderByOrderId,
  getMyOrders,
  createOrder,
  updateOrderStatus,
  deleteOrder,
};

