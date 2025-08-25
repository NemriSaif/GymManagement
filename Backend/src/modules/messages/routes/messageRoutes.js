const express = require('express');
const MessageController = require('../controllers/MessageController');
const authMiddleware = require('../../auth/middleware/authMiddleware');
const { roleMiddleware } = require('../../auth/middleware/roleMiddleware');
const { UPLOAD } = require('../../../config/constants');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Save into the server-level uploads directory that is statically served
    const configuredPath = UPLOAD.UPLOAD_PATH; // can be absolute or relative
    const baseUploads = path.isAbsolute(configuredPath)
      ? configuredPath
      : path.join(process.cwd(), configuredPath);
    const dest = path.join(baseUploads, 'messages');
    try {
      if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
      }
    } catch (e) {
      return cb(e);
    }
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: UPLOAD.MAX_FILE_SIZE
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and PDF files are allowed.'));
    }
  }
});

// All routes require authentication
router.use(authMiddleware);

// Get conversations
router.get('/conversations', MessageController.getConversations);

// Get messages for a conversation
router.get('/conversation/:otherUserId', MessageController.getMessages);

// Send message (with optional file upload)
router.post('/send', upload.single('file'), MessageController.sendMessage);

// Mark message as read
router.patch('/:messageId/read', MessageController.markAsRead);

// Delete message
router.delete('/:messageId', MessageController.deleteMessage);

// Get unread messages count
router.get('/unread-count', MessageController.getUnreadCount);

// Search messages
router.get('/search', MessageController.searchMessages);

// Health check
router.get('/health', (req, res) => {
  res.json({
    module: 'messages',
    status: 'OK',
    message: 'Messages module is ready',
    features: [
      'Real-time messaging via Socket.IO',
      'HTTP API for message history',
      'File upload support',
      'Message search',
      'Read receipts',
      'Conversation management'
    ],
    endpoints: [
      'GET /conversations',
      'GET /conversation/:otherUserId',
      'POST /send',
      'PATCH /:messageId/read',
      'DELETE /:messageId',
      'GET /unread-count',
      'GET /search'
    ]
  });
});

module.exports = router;
