import { Router } from 'express';
import { OrderController } from './order.controller';
import { validateGuestOrder } from './order.validation';
import {
  honeypotMiddleware,
  ipOrderLimiter,
  phoneOrderLimiter,
} from '../../middlewares/orderLimiter';

const OrderRouter = Router();

OrderRouter.get('/', OrderController.getAllOrders);
OrderRouter.get('/:orderId', OrderController.getOrderByOrderId);

OrderRouter.post(
  '/',
  honeypotMiddleware,
  ipOrderLimiter,
  phoneOrderLimiter,
  validateGuestOrder,
  OrderController.createOrder
);

export const OrderRoutes = OrderRouter;