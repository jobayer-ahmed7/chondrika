import { Request, Response } from 'express';
import { ProductService } from './product.service';

const getAllProducts = async (_req: Request, res: Response): Promise<void> => {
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

const getProductById = async (req: Request, res: Response): Promise<void> => {
  const { productId } = req.params;
  try {
    const product = await ProductService.getProductByIdFromDB(productId as string);
    if (!product) {
      res
        .status(404)
        .json({ success: false, message: 'Product not found' });
      return;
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
