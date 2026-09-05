import { Request, Response } from 'express';
import { CouponService } from './coupon.service';

const createCoupon = async (req: Request, res: Response): Promise<void> => {
  try {
    const couponData = req.body;
    const newCoupon = await CouponService.createCouponIntoDB(couponData);

    res.status(201).json({
      success: true,
      message: 'Coupon created successfully',
      data: newCoupon,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(400).json({
      success: false,
      message: err.message || 'Failed to create coupon',
    });
  }
};

const getAllCoupons = async (_req: Request, res: Response): Promise<void> => {
  try {
    const coupons = await CouponService.getAllCouponsFromDB();
    res.status(200).json({
      success: true,
      data: coupons,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch coupons',
    });
  }
};

const getCouponById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const coupon = await CouponService.getCouponByIdFromDB(id as string);

    if (!coupon) {
      res.status(404).json({
        success: false,
        message: 'Coupon not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: coupon,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch coupon details',
    });
  }
};

const updateCoupon = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const updatedCoupon = await CouponService.updateCouponInDB(id as string, updateData);

    if (!updatedCoupon) {
      res.status(404).json({
        success: false,
        message: 'Coupon not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Coupon updated successfully',
      data: updatedCoupon,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(400).json({
      success: false,
      message: err.message || 'Failed to update coupon',
    });
  }
};

const deleteCoupon = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const deletedCoupon = await CouponService.deleteCouponFromDB(id as string);

    if (!deletedCoupon) {
      res.status(404).json({
        success: false,
        message: 'Coupon not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Coupon deleted successfully',
      data: deletedCoupon,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to delete coupon',
    });
  }
};

const validateCoupon = async (req: Request, res: Response): Promise<void> => {
  try {
    const { code, subtotal } = req.body;

    if (!code) {
      res.status(400).json({
        success: false,
        message: 'কুপন কোড দেওয়া আবশ্যক',
      });
      return;
    }

    const numericSubtotal = Number(subtotal) || 0;
    const result = await CouponService.validateCouponCode(code, numericSubtotal);

    if (!result.isValid) {
      res.status(400).json({
        success: false,
        message: result.message,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        code: result.coupon?.code,
        discountAmount: result.discountAmount,
        discountType: result.coupon?.discountType,
        minOrderAmount: result.coupon?.minOrderAmount,
      },
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(500).json({
      success: false,
      message: err.message || 'কুপন যাচাই করতে সমস্যা হয়েছে',
    });
  }
};

const generateCouponCode = async (_req: Request, res: Response): Promise<void> => {
  try {
    const code = CouponService.generateRandomAlphabetCode(6);
    res.status(200).json({
      success: true,
      data: { code },
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to generate code',
    });
  }
};

export const CouponController = {
  createCoupon,
  getAllCoupons,
  getCouponById,
  updateCoupon,
  deleteCoupon,
  validateCoupon,
  generateCouponCode,
};
