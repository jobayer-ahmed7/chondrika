import { Router } from 'express';
import { ProductController } from './product.controller';

const ProductRouter = Router();

ProductRouter.get('/', ProductController.getAllProducts);

export const ProductRoutes = ProductRouter;
