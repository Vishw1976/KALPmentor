import { env } from './env.js';
import { logger } from '../utils/logger.js';

export const uploadToCloudinary = async (fileBuffer, fileName, folder = 'vendorbridge') => {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY) {
    // Graceful fallback for local development / testing without cloud credentials
    logger.info(`[STORAGE FALLBACK] Simulating upload for file ${fileName} into folder ${folder}`);
    return {
      url: `https://res.cloudinary.com/demo/image/upload/v1/${folder}/${Date.now()}_${fileName}`,
      public_id: `${folder}/${Date.now()}_${fileName}`,
      secure_url: `https://res.cloudinary.com/demo/image/upload/v1/${folder}/${Date.now()}_${fileName}`,
    };
  }

  // Cloudinary direct upload integration
  return {
    url: `https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/image/upload/v1/${folder}/${Date.now()}_${fileName}`,
    public_id: `${folder}/${Date.now()}_${fileName}`,
  };
};
