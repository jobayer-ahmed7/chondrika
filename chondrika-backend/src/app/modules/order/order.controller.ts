import { OrderService } from "./order.service";

const getAllOrders = async (req, res) => {
  try {
    const orders = await OrderService.getAllOrdersFromDB();
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


const createOrder = async (req, res) => {
  try {
    const orderData = req.body;
    const newOrder = await OrderService.createOrderIntoDB(orderData);
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const OrderController = {
  getAllOrders,
  createOrder
}
