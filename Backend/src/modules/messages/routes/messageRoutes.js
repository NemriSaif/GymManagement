const express = require('express');
const MessageController = require('../controllers/MessageController');
const authMiddleware = require('../../auth/middleware/authMiddleware');
const { roleMiddleware } = require('../../auth/middleware/roleMiddleware');
const LocalStorageService = require('../../../services/LocalStorageService');

const router = express.Router();

// Test endpoint for file uploads (with multer processing) - BEFORE auth middleware
router.post('/test-upload', 
  LocalStorageService.getLocalUpload('messages', ['image/jpeg', 'image/png', 'image/gif', 'image/webp']).single('file'),
  (req, res) => {
  console.log('TEST UPLOAD ENDPOINT HIT!');
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  console.log('Files:', req.files);
  console.log('File:', req.file);

  res.json({
    success: true,
    message: 'Test upload endpoint reached',
    headers: req.headers,
    hasBody: !!req.body,
    hasFile: !!req.file,
    bodyKeys: req.body ? Object.keys(req.body) : [],
    fileInfo: req.file ? {
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size
    } : null
  });
});

// Simple test endpoint without multer - just to test basic connectivity
router.post('/ping', (req, res) => {
  console.log('PING ENDPOINT HIT!');
  console.log('Headers:', req.headers);
  console.log('Method:', req.method);
  console.log('URL:', req.url);
  console.log('Body:', req.body);
  
  res.json({
    success: true,
    message: 'Ping successful',
    timestamp: new Date().toISOString(),
    headers: req.headers,
    method: req.method,
    url: req.url
  });
});

// All routes require authentication
router.use(authMiddleware);

// Get conversations
router.get('/conversations', MessageController.getConversations);

// Get messages for a conversation
router.get('/conversation/:otherUserId', MessageController.getMessages);

// Send message (with optional file upload)
router.post('/send', 
  LocalStorageService.getLocalUpload('messages', ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']).single('file'), 
  MessageController.sendMessage
);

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
