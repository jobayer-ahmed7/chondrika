import { Request, Response } from 'express';
import HttpStatus from 'http-status';
import config from '../../config';
import { authService } from './auth.service';

// register a user
const register = async (req: Request, res: Response) => {
  const result = await authService.register(req.body);
 
  res.status(HttpStatus.CREATED).json({
    success: true,
    message: 'User registered successfully',
    data: result,
  });
};

// verify otp
const verifyOtp = async (req: Request, res: Response) => {
  const result = await authService.verifyOtp(req.body.email, req.body.otp);

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'OTP verified successfully',
    data: result,
  });
}

// login a user 
const login = async (req: Request, res: Response) => {
  const result = await authService.login(req.body);

  const { refreshToken, accessToken } = result;

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: config.nodeEnv === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days example
  });

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'User login successful',
    statusCode: HttpStatus.OK,
    accessToken,
    data: result.user,
  });
};

// refresh token
const refreshToken =async (req: Request, res: Response) => {
  const { refreshToken } = req.cookies;

  const result = await authService.refreshToken(refreshToken);

  res.status(HttpStatus.OK).json({
    success: true,
    message: 'Token refreshed successfully',
    statusCode: HttpStatus.OK,
    token: result.accessToken,
    data: result.user,
  });
};


export const authController = {
  register,
  verifyOtp,
  login,
  refreshToken,
};
