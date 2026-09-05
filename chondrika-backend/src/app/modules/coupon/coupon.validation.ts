import { Request, Response, NextFunction } from 'express';

export const validateCreateCoupon = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { discountAmount, discountType } = req.body;

  if (discountAmount === undefined || typeof discountAmount !== 'number' || discountAmount <= 0) {
    res.status(400).json({
      success: false,
      message: 'Discount amount must be a positive number',
    });
    return;
  }

  if (discountType && !['fixed', 'percentage'].includes(discountType)) {
    res.status(400).json({
      success: false,
      message: 'Discount type must be either "fixed" or "percentage"',
    });
    return;
  }

  if (discountType === 'percentage' && (discountAmount <= 0 || discountAmount > 100)) {
    res.status(400).json({
      success: false,
      message: 'Percentage discount must be between 1 and 100',
    });
    return;
  }

  next();
};
