import { v2 as cloudinary } from 'cloudinary';
import config from './index';

if (config.cloudinary_url) {
  cloudinary.config({
    cloudinary_url: config.cloudinary_url.trim(),
    secure: true,
  });
} else {
  cloudinary.config({
    cloud_name: (config.cloudinary_cloud_name || '').trim(),
    api_key: (config.cloudinary_api_key || '').trim(),
    api_secret: (config.cloudinary_api_secret || '').trim(),
    secure: true,
  });
}

export default cloudinary;
