import { Router } from 'express';
import { authController } from './auth.controller';

const authRouter = Router();

// Register a user (Step 1: Save unverified user & send OTP)
authRouter.post('/register', authController.register);

// Verify OTP (Step 2: Confirm OTP & activate user)
authRouter.post('/verify-otp', authController.verifyOtp);

// Resend OTP
authRouter.post('/resend-otp', authController.resendOtp);

// Login with email & password
authRouter.post('/login', authController.login);

// Google OAuth Login & Database synchronization
authRouter.post('/google-login', authController.googleLogin);

// Refresh Token
authRouter.post('/refreshToken', authController.refreshToken);

export default authRouter;
