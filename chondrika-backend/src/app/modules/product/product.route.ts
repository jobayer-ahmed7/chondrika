import { Router } from 'express';

const ProductRouter = Router();

ProductRouter.get('/', (req, res) => {
  res.send('Product route is working!');
});

export const ProductRoutes = ProductRouter;
