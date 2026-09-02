import { Request, Response, NextFunction } from 'express';
import Order from '../modules/order/order.model';

/**
 * 1. Anti-Bot Honeypot Middleware
 * Automated spam bots fill hidden fields. If 'website' has a value, reject.
 */
export const honeypotMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const honeypot = req.body?.website || req.body?.hp_website;
  if (honeypot && String(honeypot).trim().length > 0) {
    res.status(400).json({
      success: false,
      message: 'Invalid submission detected.',
    });
    return;
  }
  next();
};

/**
 * 2. In-Memory IP Rate Limiter
 * Limits order attempts from a single IP (Max 5 requests per 15 minutes).
 */
interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const ipOrderStore = new Map<string, RateLimitEntry>();

// Cleanup expired IP entries periodically
const cleanupInterval = setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of ipOrderStore.entries()) {
    if (now > entry.resetTime) {
      ipOrderStore.delete(ip);
    }
  }
}, 5 * 60 * 1000);

if (cleanupInterval.unref) {
  cleanupInterval.unref();
}

export const ipOrderLimiter = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const rawIp =
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.ip ||
    req.socket.remoteAddress ||
    'unknown_ip';

  const clientIp = String(rawIp);
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxLimit = 5;

  const current = ipOrderStore.get(clientIp);

  if (!current || now > current.resetTime) {
    ipOrderStore.set(clientIp, { count: 1, resetTime: now + windowMs });
    next();
    return;
  }

  if (current.count >= maxLimit) {
    const remainingMinutes = Math.max(
      1,
      Math.ceil((current.resetTime - now) / 60000)
    );
    res.status(429).json({
      success: false,
      message: `অতিরিক্ত অর্ডার রিকোয়েস্ট পাঠানো হয়েছে। দয়া করে ${remainingMinutes} মিনিট পর আবার চেষ্টা করুন।`,
    });
    return;
  }

  current.count += 1;
  next();
};

/**
 * 3. Phone Number Rate Limiting Middleware
 * Prevents rapid repeated orders or spamming with the same phone number.
 * - Minimum 60-second cooldown between orders for the same phone.
 * - Maximum 2 orders per 30 minutes for the same phone number.
 */
export const phoneOrderLimiter = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const rawPhone = req.body?.customer?.phone;
    if (!rawPhone) {
      next();
      return;
    }

    const phone = String(rawPhone).trim();
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    const sixtySecondsAgo = new Date(Date.now() - 60 * 1000);

    const recentOrders = await Order.find({
      'customer.phone': phone,
      createdAt: { $gte: thirtyMinutesAgo },
    })
      .sort({ createdAt: -1 })
      .lean();

    // 1. Rapid fire check (within 60 seconds)
    if (recentOrders.length > 0 && recentOrders[0]?.createdAt) {
      const lastOrderTime = new Date(recentOrders[0].createdAt).getTime();
      if (lastOrderTime >= sixtySecondsAgo.getTime()) {
        res.status(429).json({
          success: false,
          message:
            'অনুগ্রহ করে অপেক্ষা করুন। ১ মিনিটের মধ্যে একাধিক অর্ডার দেওয়া যাবে না।',
        });
        return;
      }
    }

    // 2. 30-minute threshold check (maximum 2 orders per 30 mins)
    if (recentOrders.length >= 2) {
      res.status(429).json({
        success: false,
        message:
          'এই মোবাইল নম্বর দিয়ে ইতিমধ্যে সম্প্রতি অর্ডার করা হয়েছে। বিস্তারিত জানার জন্য কাস্টমার সার্ভিসে যোগাযোগ করুন।',
      });
      return;
    }

    next();
  } catch (error) {
    console.error('Phone rate limiter check error:', error);
    // On unexpected database error, allow request to proceed to avoid breaking legitimate checkouts
    next();
  }
};
