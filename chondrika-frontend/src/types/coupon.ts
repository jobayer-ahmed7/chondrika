export type DiscountType = 'fixed' | 'percentage';

export interface ICoupon {
  _id: string;
  code: string;
  discountType: DiscountType;
  discountAmount: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number | null;
  usageCount: number;
  expiresAt?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ICreateCouponPayload {
  code?: string;
  discountType?: DiscountType;
  discountAmount: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number | null;
  expiresAt?: string | null;
  isActive?: boolean;
}

export interface IUpdateCouponPayload {
  code?: string;
  discountType?: DiscountType;
  discountAmount?: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number | null;
  expiresAt?: string | null;
  isActive?: boolean;
}

export interface IValidateCouponResponse {
  success: boolean;
  message?: string;
  data?: {
    code: string;
    discountAmount: number;
    discountType: DiscountType;
    minOrderAmount?: number;
  };
}
