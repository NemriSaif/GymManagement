// FREE Cloud Storage Service - Multiple Options
// Choose one of these free solutions:

// OPTION 1: Cloudinary (Best for images - 25GB free)
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// OPTION 2: Firebase Storage (1GB free)
// const admin = require('firebase-admin');

// OPTION 3: Supabase Storage (1GB free) 
// const { createClient } = require('@supabase/supabase-js');

const multer = require('multer');
const logger = require('../config/logger');

class CloudStorageService {
  constructor() {
    // Configure Cloudinary (if using)
    if (process.env.CLOUDINARY_CLOUD_NAME) {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET
      });
    }
  }

  /**
   * OPTION 1: Cloudinary Upload (25GB free)
   * Best for: Images, Videos, PDFs
   */
  getCloudinaryUpload(folder = 'uploads', allowedTypes = ['image/jpeg', 'image/png', 'application/pdf']) {
    const storage = new CloudinaryStorage({
      cloudinary: cloudinary,
      params: {
        folder: folder,
        allowed_formats: allowedTypes.map(type => type.split('/')[1]),
        resource_type: 'auto'
      }
    });

    return multer({
      storage: storage,
      limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880 // 5MB
      }
    });
  }

  /**
   * Delete file from Cloudinary
   */
  async deleteFromCloudinary(publicId) {
    try {
      const result = await cloudinary.uploader.destroy(publicId);
      logger.info(`File deleted from Cloudinary: ${publicId}`);
      return result;
    } catch (error) {
      logger.error('Error deleting from Cloudinary:', error);
      throw error;
    }
  }

  /**
   * OPTION 2: Keep local storage (simplest - but not cloud)
   * Use this while you decide on cloud solution
   */
  getLocalUpload(folder = 'uploads', allowedTypes = ['image/jpeg', 'image/png', 'application/pdf']) {
    const path = require('path');
    const fs = require('fs');

    // Ensure upload directory exists
    const uploadDir = path.join(process.env.UPLOAD_PATH || 'uploads', folder);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const storage = multer.diskStorage({
      destination: (req, file, cb) => {
        cb(null, uploadDir);
      },
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
      }
    });

    return multer({
      storage: storage,
      limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880
      },
      fileFilter: (req, file, cb) => {
        if (allowedTypes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new Error(`Invalid file type. Allowed: ${allowedTypes.join(', ')}`));
        }
      }
    });
  }
}

module.exports = new CloudStorageService();

/*
FREE CLOUD STORAGE RECOMMENDATIONS:

1. 🎨 CLOUDINARY (Best Choice for Images)
   - 25GB free storage
   - Automatic image optimization
   - Easy setup: npm install cloudinary multer-storage-cloudinary
   - Perfect for gym photos, profile pics, etc.

2. 🔥 FIREBASE STORAGE
   - 1GB free (5GB total with Spark plan)
   - Google-backed reliability  
   - Good for all file types
   - Setup: npm install firebase-admin

3. 📦 SUPABASE STORAGE
   - 1GB free storage
   - PostgreSQL-based (like your main DB)
   - Simple API
   - Setup: npm install @supabase/supabase-js

4. 💾 KEEP LOCAL FOR NOW
   - Use the local storage option above
   - Migrate to cloud later when ready
   - No additional costs

RECOMMENDATION: Start with Cloudinary for images (free 25GB) and keep documents local for now.
*/
