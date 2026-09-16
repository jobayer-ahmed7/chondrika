import { Request, Response } from 'express';
import { ProductService } from './product.service';

const getAllProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, limit, exclude } = req.query;
    const products = await ProductService.getAllProductsFromDB({
      category: typeof category === 'string' ? category : undefined,
      limit: limit ? Number(limit) : undefined,
      exclude: typeof exclude === 'string' ? exclude : undefined,
    });
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    console.error(error);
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
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: 'Failed to fetch product' });
  }
};

const createProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const productData = req.body;
    const newProduct = await ProductService.createProductIntoDB(productData);
    res.status(201).json({
      success: true,
      message: 'প্রোডাক্ট সফলভাবে তৈরি করা হয়েছে!',
      data: newProduct,
    });
  } catch (error: unknown) {
    console.error(error);
    const err = error as { message?: string };
    res.status(400).json({
      success: false,
      message: err.message || 'প্রোডাক্ট তৈরি করতে সমস্যা হয়েছে',
    });
  }
};

const updateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { productId } = req.params;
    const updateData = req.body;
    const updatedProduct = await ProductService.updateProductIntoDB(
      productId as string,
      updateData,
    );

    if (!updatedProduct) {
      res.status(404).json({
        success: false,
        message: 'প্রোডাক্ট পাওয়া যায়নি',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'প্রোডাক্ট তথ্য সফলভাবে আপডেট হয়েছে!',
      data: updatedProduct,
    });
  } catch (error: unknown) {
    console.error(error);
    const err = error as { message?: string };
    res.status(400).json({
      success: false,
      message: err.message || 'প্রোডাক্ট আপডেট করতে সমস্যা হয়েছে',
    });
  }
};

const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { productId } = req.params;
    const deletedProduct = await ProductService.deleteProductFromDB(
      productId as string,
    );

    if (!deletedProduct) {
      res.status(404).json({
        success: false,
        message: 'প্রোডাক্ট পাওয়া যায়নি',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'প্রোডাক্ট সফলভাবে মুছে ফেলা হয়েছে',
      data: deletedProduct,
    });
  } catch (error: unknown) {
    console.error(error);
    const err = error as { message?: string };
    res.status(500).json({
      success: false,
      message: err.message || 'প্রোডাক্ট ডিলিট করতে সমস্যা হয়েছে',
    });
  }
};

const reorderProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({
        success: false,
        message: 'items array is required',
      });
      return;
    }

    await ProductService.reorderProductsInDB(items);
    res.status(200).json({
      success: true,
      message: 'প্রোডাক্ট সিরিয়াল সফলভাবে আপডেট হয়েছে',
    });
  } catch (error: unknown) {
    console.error(error);
    const err = error as { message?: string };
    res.status(500).json({
      success: false,
      message: err.message || 'সিরিয়াল আপডেট করতে সমস্যা হয়েছে',
    });
  }
};

export const ProductController = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  reorderProducts,
};
