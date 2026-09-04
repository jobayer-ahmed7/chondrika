import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

export default {
    port: process.env.PORT || 5000,
    mongodbUrl: process.env.MONGODB_URL,
    nodeEnv: process.env.NODE_ENV,

    // frontend url
    frontendUrl: process.env.FRONTEND_URL,

    // jwt secret key
    jwt_access_secret: process.env.JWT_ACCESS_SECRET,
    jwt_refresh_secret: process.env.JWT_REFRESH_SECRET,
    jwt_access_expires_in: process.env.JWT_ACCESS_EXPIRES_IN,
    jwt_refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN,

    // bcrypt

    bcrypt_salt_rounds: process.env.BCRYPT_SALT_ROUNDS || 8,

    // for otp

    gmail_user: process.env.GMAIL_USER,
    gmail_app_password: process.env.GMAIL_APP_PASSWORD,

    // cloudinary
    cloudinary_cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    cloudinary_api_key: process.env.CLOUDINARY_API_KEY,
    cloudinary_api_secret: process.env.CLOUDINARY_API_SECRET,
    cloudinary_url: process.env.CLOUDINARY_URL,

    // meta conversions api (capi)
    meta_pixel_id: process.env.META_PIXEL_ID,
    meta_capi_access_token: process.env.META_CAPI_ACCESS_TOKEN,
    meta_test_event_code: process.env.META_TEST_EVENT_CODE,
};
