const CloudStorageService = require('../services/CloudStorageService');
const logger = require('../config/logger');

class UploadController {
  /**
   * Upload image to Cloudinary
   * Useful for profile pictures, course images, etc.
   */
  async uploadImage(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }

      // The file is already uploaded to Cloudinary by multer-storage-cloudinary
      const uploadedFile = {
        url: req.file.path, // Cloudinary URL
        publicId: req.file.filename, // Cloudinary public ID for deletion
        originalName: req.file.originalname,
        size: req.file.size,
        format: req.file.format
      };

      logger.info(`File uploaded to Cloudinary: ${uploadedFile.url}`);

      res.json({
        success: true,
        message: 'File uploaded successfully',
        data: uploadedFile
      });

    } catch (error) {
      logger.error('Upload error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to upload file',
        error: error.message
      });
    }
  }

  /**
   * Delete image from Cloudinary
   */
  async deleteImage(req, res) {
    try {
      const { publicId } = req.params;

      if (!publicId) {
        return res.status(400).json({
          success: false,
          message: 'Public ID is required'
        });
      }

      const result = await CloudStorageService.deleteFromCloudinary(publicId);

      res.json({
        success: true,
        message: 'File deleted successfully',
        data: result
      });

    } catch (error) {
      logger.error('Delete error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete file',
        error: error.message
      });
    }
  }

  /**
   * Upload multiple images
   */
  async uploadMultipleImages(req, res) {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No files uploaded'
        });
      }

      const uploadedFiles = req.files.map(file => ({
        url: file.path,
        publicId: file.filename,
        originalName: file.originalname,
        size: file.size,
        format: file.format
      }));

      logger.info(`${uploadedFiles.length} files uploaded to Cloudinary`);

      res.json({
        success: true,
        message: `${uploadedFiles.length} files uploaded successfully`,
        data: uploadedFiles
      });

    } catch (error) {
      logger.error('Multiple upload error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to upload files',
        error: error.message
      });
    }
  }
}

module.exports = new UploadController();
