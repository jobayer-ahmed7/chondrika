import { NextFunction, Request, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import HttpStatus from 'http-status';
import config from '../config';

const DEFAULT_JWT_ACCESS_SECRET = 'chondrika_jwt_access_secret_dev_key_2026';

export interface AuthUserPayload extends JwtPayload {
  id?: string;
  _id?: string;
  email: string;
  role: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUserPayload | undefined;
    }
  }
}

// 1. Enforce Authentication with Role-Based Access Control
export const auth = (...requiredRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const authHeader = req.headers.authorization;
      let token: string | undefined;

      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
      } else if (req.cookies?.accessToken) {
        token = req.cookies.accessToken;
      }

      if (!token) {
        res.status(HttpStatus.UNAUTHORIZED).json({
          success: false,
          message: 'অননুমোদিত অ্যাক্সেস! অনুগ্রহ করে লগইন করুন।',
        });
        return;
      }

      const secret = (config.jwt_access_secret || DEFAULT_JWT_ACCESS_SECRET) as string;
      const decoded = jwt.verify(token, secret) as AuthUserPayload;

      // Normalize user id (id or _id)
      if (!decoded.id && decoded._id) {
        decoded.id = decoded._id;
      }

      // Check role authorization
      if (requiredRoles.length > 0 && !requiredRoles.includes(decoded.role)) {
        res.status(HttpStatus.FORBIDDEN).json({
          success: false,
          message: 'আপনার এই পেজে প্রবেশের অনুমতি নেই (Forbidden access).',
        });
        return;
      }

      req.user = decoded;
      next();
    } catch {
      res.status(HttpStatus.UNAUTHORIZED).json({
        success: false,
        message: 'টোকেন মেয়াদোত্তীর্ণ বা অবৈধ! পুনরায় লগইন করুন।',
      });
    }
  };
};

// 2. Optional Authentication: Captures user if logged in, but allows guests through
export const authOptional = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  try {
    const authHeader = req.headers.authorization;
    let token: string | undefined;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (token) {
      const secret = (config.jwt_access_secret || DEFAULT_JWT_ACCESS_SECRET) as string;
      const decoded = jwt.verify(token, secret) as AuthUserPayload;
      if (!decoded.id && decoded._id) {
        decoded.id = decoded._id;
      }
      req.user = decoded;
    }
  } catch {
    // If token verification fails, simply treat as guest
    req.user = undefined;
  }
  next();
};
