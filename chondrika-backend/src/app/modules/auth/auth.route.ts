import { Router } from 'express';
import { authController } from './auth.controller';

const authRouter = Router();

// register a user
authRouter.post(
  '/register',
  authController.register,
);

// verify otp

authRouter.post(
  '/verify-otp',
  authController.verifyOtp,
);

// login a user
authRouter.post( 
  '/login',
  authController.login,
);

// refresh token
authRouter.post(
  '/refreshToken',
  authController.refreshToken,
);

export default authRouter;
