import { Types } from 'mongoose';

export type DiscountType = 'fixed' | 'percentage';

export interface ICoupon {
  _id?: Types.ObjectId;
  code: string;
  discountType: DiscountType;
  discountAmount: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number | null;
  usageCount: number;
  expiresAt?: Date | null;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
