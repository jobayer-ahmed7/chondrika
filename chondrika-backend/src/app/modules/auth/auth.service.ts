import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import config from '../../config';
import { User } from '../user/user.model';
import { ILoginUser, IGoogleLoginPayload } from './auth.interface';
import { createToken } from './auth.utils';
import { IUser } from '../user/user.interface';
import nodemailer from 'nodemailer';

const DEFAULT_JWT_ACCESS_SECRET = 'chondrika_jwt_access_secret_dev_key_2026';
const DEFAULT_JWT_REFRESH_SECRET = 'chondrika_jwt_refresh_secret_dev_key_2026';

const generateOtp = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const sendOtpEmail = async (email: string, otp: string): Promise<void> => {
  // If SMTP is not configured in .env, log OTP to console for seamless development
  if (!config.gmail_user || !config.gmail_app_password) {
    console.warn(`\n========================================`);
    console.warn(`[CHONDRIKA DEV OTP NOTICE]`);
    console.warn(`Recipient Email: ${email}`);
    console.warn(`Verification OTP: ${otp}`);
    console.warn(`(Set GMAIL_USER and GMAIL_APP_PASSWORD in .env for production SMTP)`);
    console.warn(`========================================\n`);
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: config.gmail_user as string,
        pass: config.gmail_app_password as string,
      },
    });

    await transporter.sendMail({
      from: `"Chondrika" <${config.gmail_user}>`,
      to: email,
      subject: 'Your OTP Code for Email Verification - Chondrika',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #eee; border-radius: 12px;">
          <h2 style="color: #63331D; margin-top: 0;">চন্দ্রিকা (Chondrika)</h2>
          <p style="color: #333; font-size: 14px;">আপনার অ্যাকাউন্ট ভেরিফিকেশনের জন্য নিচের ওটিপি (OTP) কোডটি ব্যবহার করুন। কোডটির মেয়াদ <strong>১০ মিনিট</strong>।</p>
          <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #63331D; padding: 16px; background: #FAF5F0; border-radius: 8px; text-align: center; margin: 16px 0;">
            ${otp}
          </div>
          <p style="color: #888; font-size: 12px; margin-bottom: 0;">আপনি যদি এই অনুরোধটি না করে থাকেন, তবে এই ইমেইলটি উপেক্ষা করুন।</p>
        </div>
      `,
    });
  } catch (error) {
    console.error('Failed to send SMTP email, falling back to console log:', error);
    console.warn(`\n[FALLBACK OTP] Verification code for ${email} is: ${otp}\n`);
  }
};

// 1. Register a user (Step 1: Save unverified user & send OTP)
const register = async (payload: IUser) => {
  const normalizedEmail = payload.email.toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });

  // If a verified user already exists, block duplicate registration
  if (existingUser && existingUser.isVerified) {
    throw new Error('এই ইমেল দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট রয়েছে (Email is already registered).');
  }

  // If an unverified user exists from an earlier attempt, remove it
  if (existingUser && !existingUser.isVerified) {
    await User.deleteOne({ email: normalizedEmail });
  }

  const otp = generateOtp();
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await User.create({
    ...payload,
    email: normalizedEmail,
    otp,
    otpExpiry,
    isVerified: false,
    authProvider: 'local',
  });

  console.log({ otp, otpExpiry, normalizedEmail });

  await sendOtpEmail(normalizedEmail, otp);

  return { message: 'আপনার ইমেইলে OTP কোড পাঠানো হয়েছে। দয়া করে চেক করুন।' };
};

// 2. Verify OTP and activate user (Step 2: Check OTP and mark isVerified)
const verifyOtp = async (email: string, otp: string) => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+otp +otpExpiry');

  if (!user) {
    throw new Error('ব্যবহারকারী পাওয়া যায়নি (User not found).');
  }

  if (user.isVerified) {
    return { message: 'আপনার অ্যাকাউন্ট ইতিমধ্যে ভেরিফাইড। অনুগ্রহ করে লগইন করুন।' };
  }

  // Check OTP expiration
  if (!user.otpExpiry || user.otpExpiry < new Date()) {
    throw new Error('ওটিপির মেয়াদ শেষ হয়ে গেছে। দয়া করে পুনরায় ওটিপি পাঠান।');
  }

  // Check OTP match
  if (user.otp !== otp.trim()) {
    throw new Error('ভুল ওটিপি কোড। সঠিক কোডটি লিখুন।');
  }

  // Activate user
  await User.findByIdAndUpdate(user._id, {
    isVerified: true,
    otp: null,
    otpExpiry: null,
  });

  return { message: 'ইমেইল সফলভাবে ভেরিফাই হয়েছে! আপনি এখন লগইন করতে পারেন।' };
};

// 3. Resend OTP
const resendOtp = async (email: string) => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    throw new Error('ব্যবহারকারী পাওয়া যায়নি। অনুগ্রহ করে রেজিস্ট্রেশন করুন।');
  }

  if (user.isVerified) {
    throw new Error('অ্যাকাউন্টটি ইতিমধ্যে ভেরিফাইড।');
  }

  const otp = generateOtp();
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

  user.otp = otp;
  user.otpExpiry = otpExpiry;
  await user.save();

  await sendOtpEmail(normalizedEmail, otp);

  return { message: 'নতুন OTP আপনার ইমেইলে পাঠানো হয়েছে।' };
};

// 4. Login with email and password
const login = async (payload: ILoginUser) => {
  const normalizedEmail = payload.email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    throw new Error('ইমেইল বা পাসওয়ার্ড সঠিক নয় (Invalid email or password)');
  }

  // Verify that account is verified
  if (!user.isVerified) {
    throw new Error('আপনার ইমেইল ভেরিফাই করা হয়নি। অনুগ্রহ করে ইমেইল ভেরিফিকেশন সম্পন্ন করুন।');
  }

  if (!user.password) {
    throw new Error('এই অ্যাকাউন্টে গুগল দিয়ে সাইন ইন করুন (Please sign in with Google)');
  }

  const isPasswordMatch = await bcrypt.compare(payload.password, user.password);
  if (!isPasswordMatch) {
    throw new Error('ইমেইল বা পাসওয়ার্ড সঠিক নয় (Invalid email or password)');
  }

  const accessSecret = (config.jwt_access_secret || DEFAULT_JWT_ACCESS_SECRET) as string;
  const refreshSecret = (config.jwt_refresh_secret || DEFAULT_JWT_REFRESH_SECRET) as string;
  const accessExpiresIn = (config.jwt_access_expires_in || '7d') as string;
  const refreshExpiresIn = (config.jwt_refresh_expires_in || '30d') as string;

  const accessToken = createToken(
    { email: user.email, role: user.role, id: user._id.toString() },
    accessSecret,
    accessExpiresIn,
  );

  const refreshToken = createToken(
    { email: user.email, role: user.role, id: user._id.toString() },
    refreshSecret,
    refreshExpiresIn,
  );

  return {
    accessToken,
    refreshToken,
    user: {
      _id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
    },
  };
};

// 5. Google OAuth Login & First-Time Database Synchronization
const googleLogin = async (payload: IGoogleLoginPayload) => {
  const normalizedEmail = payload.email.toLowerCase().trim();
  let user = await User.findOne({ email: normalizedEmail });

  const userName = payload.name?.trim() || normalizedEmail.split('@')[0];

  // First time login: Create user in database
  if (!user) {
    const newUserData: Partial<IUser> = {
      name: String(userName),
      email: normalizedEmail,
      avatar: payload.avatar || '',
      role: 'customer',
      isVerified: true,
      authProvider: 'google',
    };
    user = await User.create(newUserData);
  } else {
    // Existing user: ensure isVerified is true & sync avatar if missing
    let hasChanges = false;
    if (!user.isVerified) {
      user.isVerified = true;
      hasChanges = true;
    }
    if (payload.avatar && !user.avatar) {
      user.avatar = payload.avatar;
      hasChanges = true;
    }
    if (hasChanges) {
      await user.save();
    }
  }

  const accessSecret = (config.jwt_access_secret || DEFAULT_JWT_ACCESS_SECRET) as string;
  const refreshSecret = (config.jwt_refresh_secret || DEFAULT_JWT_REFRESH_SECRET) as string;
  const accessExpiresIn = (config.jwt_access_expires_in || '7d') as string;
  const refreshExpiresIn = (config.jwt_refresh_expires_in || '30d') as string;

  const accessToken = createToken(
    { email: user.email, role: user.role, id: user._id.toString() },
    accessSecret,
    accessExpiresIn,
  );

  const refreshToken = createToken(
    { email: user.email, role: user.role, id: user._id.toString() },
    refreshSecret,
    refreshExpiresIn,
  );

  return {
    accessToken,
    refreshToken,
    user: {
      _id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
    },
  };
};

// 6. Refresh Token
const refreshToken = async (incomingRefreshToken: string) => {
  const refreshSecret = (config.jwt_refresh_secret || DEFAULT_JWT_REFRESH_SECRET) as string;
  const accessSecret = (config.jwt_access_secret || DEFAULT_JWT_ACCESS_SECRET) as string;
  const accessExpiresIn = (config.jwt_access_expires_in || '7d') as string;

  const decode = jwt.verify(incomingRefreshToken, refreshSecret) as {
    email: string;
    role: string;
  };

  const user = await User.findOne({ email: decode.email });
  if (!user) {
    throw new Error('User not found');
  }

  const accessToken = createToken(
    { email: user.email, role: user.role, id: user._id.toString() },
    accessSecret,
    accessExpiresIn,
  );

  return {
    accessToken,
    user: {
      _id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
    },
  };
};

export const authService = {
  register,
  verifyOtp,
  resendOtp,
  login,
  googleLogin,
  refreshToken,
};
