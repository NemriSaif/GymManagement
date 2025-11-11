const multer = require('multer');
const path = require('path');
const fs = require('fs');
const logger = require('../config/logger');

class LocalStorageService {
  /**
   * Create multer storage for local file uploads
   * @param {string} folder - Subfolder within uploads directory
   * @param {string[]} allowedTypes - Array of allowed MIME types
   * @returns {multer.Multer} Configured multer instance
   */
  static getLocalUpload(folder = 'general', allowedTypes = []) {
    // Ensure uploads directory exists
    const uploadsDir = path.join(__dirname, '../../uploads', folder);
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Configure multer storage
    const storage = multer.diskStorage({
      destination: (req, file, cb) => {
        // Store folder in request for later use
        req.uploadFolder = folder;
        cb(null, uploadsDir);
      },
      filename: (req, file, cb) => {
        // Generate unique filename with timestamp
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const extension = path.extname(file.originalname);
        const filename = `${folder}-${uniqueSuffix}${extension}`;
        cb(null, filename);
      }
    });

    // File filter
    const fileFilter = (req, file, cb) => {
      if (allowedTypes.length === 0 || allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error(`File type ${file.mimetype} not allowed. Allowed types: ${allowedTypes.join(', ')}`), false);
      }
    };

    return multer({
      storage: storage,
      fileFilter: fileFilter,
      limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
      }
    });
  }

  /**
   * Delete local file
   * @param {string} filePath - Path to file to delete
   * @returns {boolean} Success status
   */
  static deleteFile(filePath) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        logger.info(`File deleted: ${filePath}`);
        return true;
      }
      return false;
    } catch (error) {
      logger.error(`Error deleting file ${filePath}:`, error);
      return false;
    }
  }

  /**
   * Get file info
   * @param {string} filename - Filename
   * @param {string} folder - Folder name
   * @returns {object} File info
   */
  static getFileInfo(filename, folder = 'general') {
    const filePath = path.join(__dirname, '../../uploads', folder, filename);
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:3001';
    const fullUrl = `${backendUrl}/uploads/${folder}/${filename}`;

    try {
      const stats = fs.statSync(filePath);
      return {
        filename: filename,
        path: filePath,
        url: fullUrl,
        size: stats.size,
        createdAt: stats.birthtime,
        modifiedAt: stats.mtime
      };
    } catch (error) {
      logger.error(`Error getting file info for ${filePath}:`, error);
      return null;
    }
  }
}

module.exports = LocalStorageService;