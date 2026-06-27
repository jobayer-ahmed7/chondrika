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

const getProductById = async (req, res) => {
  const { productId } = req.params;
  try {
    const product = await ProductService.getProductByIdFromDB(productId);
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    console.log(error);
    res
      .status(500)
      .json({ success: false, message: 'Failed to fetch product' });
  }
};

export const ProductController = {
  getAllProducts,
  getProductById,
};
