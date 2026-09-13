import { Router } from 'express';
import { CouponController } from './coupon.controller';
import { validateCreateCoupon } from './coupon.validation';
import { auth } from '../../middlewares/auth';

const router = Router();

// Public validation endpoint for customers during checkout
router.post('/validate', CouponController.validateCoupon);

// Admin endpoints
router.get('/generate-code', auth('admin'), CouponController.generateCouponCode);
router.get('/', auth('admin'), CouponController.getAllCoupons);
router.get('/:id', auth('admin'), CouponController.getCouponById);
router.post('/', auth('admin'), validateCreateCoupon, CouponController.createCoupon);
router.patch('/:id', auth('admin'), CouponController.updateCoupon);
router.delete('/:id', auth('admin'), CouponController.deleteCoupon);

export const CouponRoutes = router;
