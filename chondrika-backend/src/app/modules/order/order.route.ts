import { Router } from 'express';
import { OrderController } from './order.controller';
import { validateGuestOrder } from './order.validation';
import {
  honeypotMiddleware,
  ipOrderLimiter,
  phoneOrderLimiter,
} from '../../middlewares/orderLimiter';
import { auth, authOptional } from '../../middlewares/auth';

const OrderRouter = Router();

// Private customer route: Get orders belonging to authenticated customer
OrderRouter.get('/my-orders', auth('customer'), OrderController.getMyOrders);

// Admin or General Order listing
OrderRouter.get('/', OrderController.getAllOrders);

// Single order details by human-readable orderId
OrderRouter.get('/:orderId', OrderController.getOrderByOrderId);

// Admin-protected order status update & deletion
OrderRouter.patch('/:id/status', auth('admin'), OrderController.updateOrderStatus);
OrderRouter.delete('/:id', auth('admin'), OrderController.deleteOrder);

// Order Placement: Supports BOTH non-logged-in guests and logged-in customers
OrderRouter.post(
  '/',
  honeypotMiddleware,
  ipOrderLimiter,
  phoneOrderLimiter,
  validateGuestOrder,
  authOptional,
  OrderController.createOrder
);

export const OrderRoutes = OrderRouter;