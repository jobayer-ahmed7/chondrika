import { Router } from 'express';
import { UploadController } from './upload.controller';
import { auth } from '../../middlewares/auth';
import { upload } from '../../middlewares/upload';

const UploadRouter = Router();

// Single image upload (Admin only)
UploadRouter.post(
  '/image',
  auth('admin'),
  upload.single('image'),
  UploadController.uploadSingleImage
);

// Multiple image upload (Admin only, up to 10 images)
UploadRouter.post(
  '/images',
  auth('admin'),
  upload.array('images', 10),
  UploadController.uploadMultipleImages
);

export const UploadRoutes = UploadRouter;
