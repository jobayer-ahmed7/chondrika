import { ICoupon } from './coupon.interface';
import Coupon from './coupon.model';

// Utility to generate a 6-letter uppercase alphabetic code (A-Z)
const generateRandomAlphabetCode = (length = 6): string => {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += letters.charAt(Math.floor(Math.random() * letters.length));
  }
  return result;
};

const createCouponIntoDB = async (payload: Partial<ICoupon>) => {
  let finalCode: string;

  if (!payload.code || !payload.code.trim()) {
    let isUnique = false;
    let generated = '';
    while (!isUnique) {
      generated = generateRandomAlphabetCode(6);
      const existing = await Coupon.findOne({ code: generated });
      if (!existing) isUnique = true;
    }
    finalCode = generated;
  } else {
    finalCode = payload.code.trim().toUpperCase();
    // Check if code already exists
    const existing = await Coupon.findOne({ code: finalCode });
    if (existing) {
      throw new Error(`Coupon with code "${finalCode}" already exists.`);
    }
  }

  const couponDoc: Partial<ICoupon> = {
    code: finalCode,
    discountType: payload.discountType || 'fixed',
    discountAmount: payload.discountAmount || 0,
    minOrderAmount: payload.minOrderAmount || 0,
    usageLimit: payload.usageLimit || null,
    usageCount: 0,
    expiresAt: payload.expiresAt ? new Date(payload.expiresAt) : null,
    isActive: payload.isActive !== undefined ? payload.isActive : true,
  };

  if (payload.maxDiscountAmount !== undefined) {
    couponDoc.maxDiscountAmount = payload.maxDiscountAmount;
  }

  const newCoupon = await Coupon.create(couponDoc);
  return newCoupon;
};

const getAllCouponsFromDB = async () => {
  const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
  return coupons;
};

const getCouponByIdFromDB = async (id: string) => {
  const coupon = await Coupon.findById(id).lean();
  return coupon;
};

const updateCouponInDB = async (id: string, payload: Partial<ICoupon>) => {
  if (payload.code) {
    payload.code = payload.code.trim().toUpperCase();
    const existing = await Coupon.findOne({ code: payload.code, _id: { $ne: id } });
    if (existing) {
      throw new Error(`Coupon with code "${payload.code}" already exists.`);
    }
  }

  const updatedCoupon = await Coupon.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  return updatedCoupon;
};

const deleteCouponFromDB = async (id: string) => {
  const deletedCoupon = await Coupon.findByIdAndDelete(id);
  return deletedCoupon;
};

interface ValidateCouponResult {
  isValid: boolean;
  message?: string;
  coupon?: ICoupon;
  discountAmount?: number;
}

const validateCouponCode = async (
  code: string,
  subtotal: number
): Promise<ValidateCouponResult> => {
  if (!code || typeof code !== 'string') {
    return {
      isValid: false,
      message: 'কুপন কোড প্রদান করা আবশ্যক। (Coupon code is required)',
    };
  }

  const normalizedCode = code.trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: normalizedCode }).lean();

  if (!coupon) {
    return {
      isValid: false,
      message: 'অবৈধ কুপন কোড! অনুগ্রহ করে সঠিক কোড দিন। (Invalid coupon code)',
    };
  }

  if (!coupon.isActive) {
    return {
      isValid: false,
      message: 'এই কুপন কোডটি বর্তমানে নিষ্ক্রিয় রয়েছে। (This coupon is inactive)',
    };
  }

  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    return {
      isValid: false,
      message: 'এই কুপনের মেয়াদের সময় শেষ হয়ে গেছে। (This coupon has expired)',
    };
  }

  if (
    coupon.usageLimit &&
    typeof coupon.usageLimit === 'number' &&
    coupon.usageCount >= coupon.usageLimit
  ) {
    return {
      isValid: false,
      message: 'এই কুপনটির সর্বোচ্চ ব্যবহারের সীমা শেষ হয়ে গেছে। (Coupon usage limit exceeded)',
    };
  }

  if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
    return {
      isValid: false,
      message: `এই কুপনটি ব্যবহার করতে কমপক্ষে ৳${coupon.minOrderAmount} টাকার অর্ডার প্রয়োজন। (Minimum order of ৳${coupon.minOrderAmount} required)`,
    };
  }

  // Calculate discount amount
  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = Math.round((subtotal * coupon.discountAmount) / 100);
    if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) {
      discount = coupon.maxDiscountAmount;
    }
  } else {
    // Fixed amount
    discount = coupon.discountAmount;
  }

  // Cannot discount more than subtotal
  discount = Math.min(subtotal, Math.max(0, discount));

  return {
    isValid: true,
    message: 'কুপনটি সফলভাবে প্রয়োগ করা হয়েছে! (Coupon applied successfully)',
    coupon,
    discountAmount: discount,
  };
};

// Atomically validate and increment coupon in a single DB operation to eliminate race conditions
const applyAndIncrementCoupon = async (
  code: string,
  subtotal: number,
): Promise<ValidateCouponResult> => {
  if (!code || typeof code !== 'string') {
    return {
      isValid: false,
      message: 'কুপন কোড প্রদান করা আবশ্যক। (Coupon code is required)',
    };
  }

  const normalizedCode = code.trim().toUpperCase();
  const now = new Date();

  // Atomically check eligibility and increment usageCount in one round-trip
  const coupon = await Coupon.findOneAndUpdate(
    {
      code: normalizedCode,
      isActive: true,
      $and: [
        {
          $or: [
            { expiresAt: null },
            { expiresAt: { $gt: now } },
          ],
        },
        {
          $or: [
            { usageLimit: null },
            { $expr: { $lt: ['$usageCount', '$usageLimit'] } },
          ],
        },
        {
          $or: [
            { minOrderAmount: { $exists: false } },
            { minOrderAmount: 0 },
            { minOrderAmount: { $lte: subtotal } },
          ],
        },
      ],
    },
    { $inc: { usageCount: 1 } },
    { returnDocument: 'after' },
  ).lean();

  if (!coupon) {
    // Determine the specific reason for failure for clear customer feedback
    return validateCouponCode(normalizedCode, subtotal);
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = Math.round((subtotal * coupon.discountAmount) / 100);
    if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) {
      discount = coupon.maxDiscountAmount;
    }
  } else {
    discount = coupon.discountAmount;
  }

  discount = Math.min(subtotal, Math.max(0, discount));

  return {
    isValid: true,
    message: 'কুপনটি সফলভাবে প্রয়োগ করা হয়েছে! (Coupon applied successfully)',
    coupon,
    discountAmount: discount,
  };
};

const rollbackCouponUsage = async (code: string) => {
  if (!code) return;
  const normalizedCode = code.trim().toUpperCase();
  await Coupon.findOneAndUpdate(
    { code: normalizedCode, usageCount: { $gt: 0 } },
    { $inc: { usageCount: -1 } },
  );
};

const incrementCouponUsage = async (code: string) => {
  if (!code) return;
  const normalizedCode = code.trim().toUpperCase();
  await Coupon.findOneAndUpdate(
    { code: normalizedCode },
    { $inc: { usageCount: 1 } }
  );
};

export const CouponService = {
  createCouponIntoDB,
  getAllCouponsFromDB,
  getCouponByIdFromDB,
  updateCouponInDB,
  deleteCouponFromDB,
  validateCouponCode,
  applyAndIncrementCoupon,
  rollbackCouponUsage,
  incrementCouponUsage,
  generateRandomAlphabetCode,
};
