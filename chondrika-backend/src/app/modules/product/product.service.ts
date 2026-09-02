import { IProduct } from './product.interface';
import Product from './product.model';

const getAllProductsFromDB = async () => {
  const products = await Product.find().sort({ createdAt: -1 });
  return products;
};

const getProductByIdFromDB = async (productId: string) => {
  const product = await Product.findById(productId);
  return product;
};

const createProductIntoDB = async (payload: Partial<IProduct>) => {
  const product = await Product.create(payload);
  return product;
};

const updateProductIntoDB = async (
  productId: string,
  payload: Partial<IProduct>,
) => {
  const product = await Product.findByIdAndUpdate(productId, payload, {
    new: true,
    runValidators: true,
  });
  return product;
};

const deleteProductFromDB = async (productId: string) => {
  const product = await Product.findByIdAndDelete(productId);
  return product;
};

export const ProductService = {
  getAllProductsFromDB,
  getProductByIdFromDB,
  createProductIntoDB,
  updateProductIntoDB,
  deleteProductFromDB,
};

