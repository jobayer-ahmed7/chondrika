import Product from './product.model';

const getAllProductsFromDB = async () => {
  const products = await Product.find();
  return products;
};

const getProductByIdFromDB = async (productId: string) => {
    const product = await Product.findById(productId);
    return product;
}

export const ProductService = {
  getAllProductsFromDB, 
  getProductByIdFromDB,
};
