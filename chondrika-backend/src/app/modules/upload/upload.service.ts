import { Readable } from 'stream';
import { UploadApiResponse, UploadApiErrorResponse } from 'cloudinary';
import cloudinary from '../../config/cloudinary.config';

/**
 * Simple image upload directly to Cloudinary without any transformations.
 */
const uploadSingleToCloudinary = (
  file: Express.Multer.File,
  folder = 'chondrika/products'
): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error?: UploadApiErrorResponse, result?: UploadApiResponse) => {
        if (error || !result) {
          return reject(error || new Error('Cloudinary upload failed'));
        }
        resolve(result);
      }
    );

    Readable.from(file.buffer).pipe(uploadStream);
  });
};

const uploadMultipleToCloudinary = async (
  files: Express.Multer.File[],
  folder = 'chondrika/products'
): Promise<UploadApiResponse[]> => {
  const uploadPromises = files.map((file) =>
    uploadSingleToCloudinary(file, folder)
  );
  return Promise.all(uploadPromises);
};

export const UploadService = {
  uploadSingleToCloudinary,
  uploadMultipleToCloudinary,
};
