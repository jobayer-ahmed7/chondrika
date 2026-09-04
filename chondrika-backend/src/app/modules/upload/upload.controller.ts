import { Request, Response } from 'express';
import HttpStatus from 'http-status';
import { UploadService } from './upload.service';

const uploadSingleImage = async (req: Request, res: Response): Promise<void> => {
  try {
    const file = req.file;
    if (!file) {
      res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: 'কোনো ইমেজ ফাইল পাওয়া যায়নি। অনুগ্রহ করে ছবি সিলেক্ট করুন।',
      });
      return;
    }

    const folder = (req.body.folder as string) || 'chondrika/products';
    const result = await UploadService.uploadSingleToCloudinary(file, folder);

    res.status(HttpStatus.OK).json({
      success: true,
      message: 'ছবি সফলভাবে ক্লাউডিনারি-তে আপলোড হয়েছে।',
      data: {
        url: result.secure_url,
        publicId: result.public_id,
        format: result.format,
        bytes: result.bytes,
      },
    });
  } catch (error: unknown) {
    console.error('Cloudinary Single Upload Error:', error);
    const err = error as { message?: string };
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: err.message || 'ছবি আপলোড করতে সমস্যা হয়েছে।',
    });
  }
};

const uploadMultipleImages = async (req: Request, res: Response): Promise<void> => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: 'কোনো ইমেজ ফাইল পাওয়া যায়নি।',
      });
      return;
    }

    const folder = (req.body.folder as string) || 'chondrika/products';
    const results = await UploadService.uploadMultipleToCloudinary(files, folder);

    res.status(HttpStatus.OK).json({
      success: true,
      message: 'ছবিসমূহ সফলভাবে ক্লাউডিনারি-তে আপলোড হয়েছে।',
      data: results.map((result) => ({
        url: result.secure_url,
        publicId: result.public_id,
        format: result.format,
        bytes: result.bytes,
      })),
    });
  } catch (error: unknown) {
    console.error('Cloudinary Multiple Upload Error:', error);
    const err = error as { message?: string };
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: err.message || 'ছবিসমূহ আপলোড করতে সমস্যা হয়েছে।',
    });
  }
};

export const UploadController = {
  uploadSingleImage,
  uploadMultipleImages,
};
