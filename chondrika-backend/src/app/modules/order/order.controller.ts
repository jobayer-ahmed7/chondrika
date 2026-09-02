import { Request, Response } from 'express';
import { OrderService } from './order.service';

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

const createOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const orderData = req.body;
    const newOrder = await OrderService.createOrderIntoDB(orderData);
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

export const OrderController = {
  getAllOrders,
  getOrderByOrderId,
  createOrder,
};
