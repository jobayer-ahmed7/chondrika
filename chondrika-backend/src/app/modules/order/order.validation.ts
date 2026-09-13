import { Request, Response, NextFunction } from 'express';

export const validateGuestOrder = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { customer, items } = req.body;

  if (!customer) {
    res.status(400).json({
      success: false,
      message: 'গ্রাহকের তথ্য দেওয়া আবশ্যক (Customer information is required)',
    });
    return;
  }

  const { name, phone, zila, thana, address } = customer;

  // 1. Name validation
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    res.status(400).json({
      success: false,
      message: 'আপনার সঠিক নাম লিখুন (Name is required, minimum 2 characters)',
    });
    return;
  }

  // 2. Phone validation: Must start with "01" and total 11 digits
  const cleanPhone = phone ? String(phone).trim() : '';
  const bdPhoneRegex = /^01\d{9}$/;
  if (!cleanPhone || !bdPhoneRegex.test(cleanPhone)) {
    res.status(400).json({
      success: false,
      message:
        'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX) যা "01" দিয়ে শুরু',
    });
    return;
  }

  // 3. Zila validation
  if (!zila || typeof zila !== 'string' || zila.trim().length === 0) {
    res.status(400).json({
      success: false,
      message: 'আপনার জেলা নির্বাচন করুন (Zila/District is required)',
    });
    return;
  }

  // 4. Thana validation
  if (!thana || typeof thana !== 'string' || thana.trim().length === 0) {
    res.status(400).json({
      success: false,
      message: 'আপনার থানা বা উপজেলা লিখুন (Thana/Upazila is required)',
    });
    return;
  }

  // 5. Details address validation
  if (!address || typeof address !== 'string' || address.trim().length < 5) {
    res.status(400).json({
      success: false,
      message: 'আপনার বিস্তারিত ঠিকানা লিখুন (Detailed address is required)',
    });
    return;
  }

  // 6. Items validation
  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({
      success: false,
      message: 'কার্টে অন্তত একটি পণ্য থাকতে হবে (At least one item is required)',
    });
    return;
  }

  for (const item of items) {
    if (!item.product || typeof item.quantity !== 'number' || item.quantity <= 0) {
      res.status(400).json({
        success: false,
        message: 'পণ্য এবং পরিমাণের তথ্য সঠিক নয় (Invalid product or quantity in order items)',
      });
      return;
    }
  }

  next();
};
