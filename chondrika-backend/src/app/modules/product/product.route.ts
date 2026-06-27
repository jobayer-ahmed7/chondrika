import { Router } from 'express';
import { ProductController } from './product.controller';

const ProductRouter = Router();

ProductRouter.get('/', ProductController.getAllProducts);
ProductRouter.get('/:productId', ProductController.getProductById);

export const ProductRoutes = ProductRouter;
