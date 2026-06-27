import { ProductService } from './product.service';

const getAllProducts = async (req, res) => {
  try {
    const products = await ProductService.getAllProductsFromDB();
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    console.log(error);
    res
      .status(500)
      .json({ success: false, message: 'Failed to fetch products' });
  }
};

export const ProductController = {
  getAllProducts,
};
