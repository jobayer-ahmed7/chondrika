import { Request, Response } from 'express';
import HttpStatus from 'http-status';
import config from '../../config';
import { authService } from './auth.service';

// 1. Register a user (Step 1)
const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await authService.register(req.body);
    res.status(HttpStatus.CREATED).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(HttpStatus.BAD_REQUEST).json({
      success: false,
      message: err.message || 'রেজিস্ট্রেশন সম্পন্ন করা সম্ভব হয়নি।',
    });
  }
};

// 2. Verify OTP (Step 2)
const verifyOtp = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: 'ইমেইল এবং ওটিপি কোড দেওয়া আবশ্যক',
      });
      return;
    }

    const result = await authService.verifyOtp(email, otp);
    res.status(HttpStatus.OK).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(HttpStatus.BAD_REQUEST).json({
      success: false,
      message: err.message || 'ওটিপি ভেরিফিকেশন ব্যর্থ হয়েছে।',
    });
  }
};

// 3. Resend OTP
const resendOtp = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: 'ইমেইল দেওয়া আবশ্যক',
      });
      return;
    }

    const result = await authService.resendOtp(email);
    res.status(HttpStatus.OK).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(HttpStatus.BAD_REQUEST).json({
      success: false,
      message: err.message || 'ওটিপি পুনরায় পাঠাতে সমস্যা হয়েছে।',
    });
  }
};

// 4. Login with email & password
const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await authService.login(req.body);
    const { refreshToken, accessToken, user } = result;

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: config.nodeEnv === 'production' ? 'none' : 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    res.status(HttpStatus.OK).json({
      success: true,
      message: 'লগইন সফল হয়েছে!',
      statusCode: HttpStatus.OK,
      accessToken,
      data: user,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(HttpStatus.UNAUTHORIZED).json({
      success: false,
      message: err.message || 'ইমেইল বা পাসওয়ার্ড সঠিক নয়',
    });
  }
};

// 5. Google OAuth Login & Sync
const googleLogin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, avatar } = req.body;
    if (!email) {
      res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: 'গুগল ইমেইল প্রয়োজন',
      });
      return;
    }

    const result = await authService.googleLogin({ name, email, avatar });
    const { refreshToken, accessToken, user } = result;

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: config.nodeEnv === 'production' ? 'none' : 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.status(HttpStatus.OK).json({
      success: true,
      message: 'গুগল সাইন-ইন সফল হয়েছে!',
      statusCode: HttpStatus.OK,
      accessToken,
      data: user,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: err.message || 'গুগল সাইন-ইন প্রক্রিয়ায় সমস্যা হয়েছে',
    });
  }
};

// 6. Refresh Token
const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) {
      res.status(HttpStatus.UNAUTHORIZED).json({
        success: false,
        message: 'রিফ্রেশ টোকেন পাওয়া যায়নি',
      });
      return;
    }

    const result = await authService.refreshToken(token);

    res.status(HttpStatus.OK).json({
      success: true,
      message: 'টোকেন সফলভাবে রিফ্রেশ করা হয়েছে',
      statusCode: HttpStatus.OK,
      token: result.accessToken,
      data: result.user,
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(HttpStatus.UNAUTHORIZED).json({
      success: false,
      message: err.message || 'টোকেন মেয়াদোত্তীর্ণ বা অবৈধ',
    });
  }
};

export const authController = {
  register,
  verifyOtp,
  resendOtp,
  login,
  googleLogin,
  refreshToken,
};
