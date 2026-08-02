import { IOrder } from './order.interface';
import Order from './order.model';

const getAllOrdersFromDB = async () => {
  const orders = await Order.find();
  return orders;
}; 

const createOrderIntoDB = async (orderData: IOrder) => {
  const newOrder =  Order.create(orderData);
  return newOrder;
}

export const OrderService = {
  getAllOrdersFromDB,
  createOrderIntoDB
};
 