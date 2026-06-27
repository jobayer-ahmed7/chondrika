import Product from './product.model';

const getAllProductsFromDB = async () => {
  const products = await Product.find();
  return products;
};

export const ProductService = {
  getAllProductsFromDB,
};
