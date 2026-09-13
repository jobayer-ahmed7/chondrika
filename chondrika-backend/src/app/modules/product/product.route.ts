import { Router } from 'express';
import { ProductController } from './product.controller';
import { auth } from '../../middlewares/auth';

const ProductRouter = Router();

// Public routes: view products
ProductRouter.get('/', ProductController.getAllProducts);
ProductRouter.get('/:productId', ProductController.getProductById);

// Admin-protected routes: manage products
ProductRouter.post('/', auth('admin'), ProductController.createProduct);
ProductRouter.patch('/reorder', auth('admin'), ProductController.reorderProducts);
ProductRouter.patch('/:productId', auth('admin'), ProductController.updateProduct);
ProductRouter.delete('/:productId', auth('admin'), ProductController.deleteProduct);

export const ProductRoutes = ProductRouter;

