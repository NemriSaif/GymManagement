const express = require('express');
const UploadController = require('../controllers/UploadController');
const LocalStorageService = require('../services/LocalStorageService');
const authMiddleware = require('../modules/auth/middleware/authMiddleware');
const { anyRole } = require('../modules/auth/middleware/roleMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

/**
 * Upload single image to local storage
 * POST /api/upload/image
 */
router.post('/image',
  anyRole,
  LocalStorageService.getLocalUpload('profile-images', ['image/jpeg', 'image/png', 'image/gif', 'image/webp']).single('image'),
  UploadController.uploadImage
);

/**
 * Upload multiple images to local storage
 * POST /api/upload/images
 */
router.post('/images',
  anyRole,
  LocalStorageService.getLocalUpload('gallery', ['image/jpeg', 'image/png', 'image/gif', 'image/webp']).array('images', 5),
  UploadController.uploadMultipleImages
);

/**
 * Upload course image
 * POST /api/upload/course-image
 */
router.post('/course-image',
  anyRole,
  LocalStorageService.getLocalUpload('courses', ['image/jpeg', 'image/png', 'image/gif', 'image/webp']).single('courseImage'),
  UploadController.uploadImage
);

/**
 * Upload documents/PDFs to local storage
 * POST /api/upload/document
 */
router.post('/document',
  anyRole,
  LocalStorageService.getLocalUpload('documents', ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']).single('document'),
  UploadController.uploadImage
);

/**
 * Delete file from Cloudinary
 * DELETE /api/upload/:publicId
 */
router.delete('/:publicId', 
  anyRole,
  UploadController.deleteImage
);

// Health check
router.get('/health', (req, res) => {
  res.json({
    module: 'upload',
    status: 'OK',
    message: 'Upload service ready',
    cloudStorage: process.env.CLOUDINARY_CLOUD_NAME ? 'Cloudinary configured' : 'Cloudinary not configured',
    routes: [
      'POST /image - Upload single image',
      'POST /images - Upload multiple images',
      'POST /course-image - Upload course image',
      'POST /document - Upload document',
      'DELETE /:publicId - Delete file'
    ]
  });
});

module.exports = router;
