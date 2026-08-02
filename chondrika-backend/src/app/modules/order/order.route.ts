import { Router } from "express";
import { OrderController } from "./order.controller";

const OrderRouter = Router()

OrderRouter.get("/", OrderController.getAllOrders)

OrderRouter.post("/", OrderController.createOrder)

export const OrderRoutes = OrderRouter 