const LocalStorageService = require('../services/LocalStorageService');
const logger = require('../config/logger');

class UploadController {
  /**
   * Upload image to local storage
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

      // Get file info from local storage
      const folder = req.uploadFolder || 'general';
      const fileInfo = LocalStorageService.getFileInfo(req.file.filename, folder);

      if (!fileInfo) {
        return res.status(500).json({
          success: false,
          message: 'Failed to get file information'
        });
      }

      const uploadedFile = {
        url: fileInfo.url, // Local URL path
        filename: req.file.filename, // Local filename
        originalName: req.file.originalname,
        size: req.file.size,
        format: req.file.mimetype.split('/')[1] || 'unknown'
      };

      logger.info(`File uploaded locally: ${uploadedFile.url}`);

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

      const folder = req.uploadFolder || 'general';
      const uploadedFiles = [];

      for (const file of req.files) {
        const fileInfo = LocalStorageService.getFileInfo(file.filename, folder);
        if (fileInfo) {
          uploadedFiles.push({
            url: fileInfo.url,
            filename: file.filename,
            originalName: file.originalname,
            size: file.size,
            format: file.mimetype.split('/')[1] || 'unknown'
          });
        }
      }

      if (uploadedFiles.length === 0) {
        return res.status(500).json({
          success: false,
          message: 'Failed to get file information for uploaded files'
        });
      }

      logger.info(`${uploadedFiles.length} files uploaded locally`);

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
