import { Router } from 'express';
import { CapiController } from './capi.controller';
import { ipOrderLimiter } from '../../middlewares/orderLimiter';

const CapiRouter = Router();

// Rate-limited CAPI event proxy endpoint
CapiRouter.post('/events', ipOrderLimiter, CapiController.handleCapiEvent);

export const CapiRoutes = CapiRouter;
