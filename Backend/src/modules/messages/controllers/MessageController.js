const MessageService = require('../services/MessageService');
const LocalStorageService = require('../../../services/LocalStorageService');
const logger = require('../../../config/logger');

class MessageController {
  /**
   * Get conversations for authenticated user
   */
  async getConversations(req, res, next) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20 } = req.query;

      const result = await MessageService.getConversations(userId, { page, limit });

      res.json({
        success: true,
        data: result,
        message: 'Conversations retrieved successfully'
      });
    } catch (error) {
      logger.error('Get conversations error:', error);
      next(error);
    }
  }

  /**
   * Get messages for a conversation
   */
  async getMessages(req, res, next) {
    try {
      const userId = req.user.id;
      const { otherUserId } = req.params;
      const { page = 1, limit = 50 } = req.query;

      if (!otherUserId) {
        return res.status(400).json({
          success: false,
          message: 'Other user ID is required'
        });
      }

      const result = await MessageService.getMessages(userId, otherUserId, { page, limit });

      res.json({
        success: true,
        data: result,
        message: 'Messages retrieved successfully'
      });
    } catch (error) {
      logger.error('Get messages error:', error);
      next(error);
    }
  }

  /**
   * Send message via HTTP API
   */
  async sendMessage(req, res, next) {
    try {
      const { receiverId, content, messageType = 'text' } = req.body;

      if (!receiverId || !content) {
        return res.status(400).json({
          success: false,
          message: 'Receiver ID and content are required'
        });
      }

      // Ask before the base64 branch writes to disk; multer has stored its file already
      await MessageService.assertCanMessage(req.user, receiverId).catch((error) => {
        if (req.file) LocalStorageService.deleteFile(req.file.path);
        throw error;
      });

      // Handle file upload if present
      let fileData = null;
      if (req.file) {
        // Handle FormData file upload (existing logic)
        const backendUrl = process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`;
        const absoluteUrl = `${backendUrl}/uploads/messages/${req.file.filename}`;
        fileData = {
          url: absoluteUrl,
          name: req.file.originalname,
          size: req.file.size
        };
      } else if (req.body.file && req.body.file.data) {
        // Handle base64 file upload (new logic for React Native)
        const { file } = req.body;
        const base64Data = file.data;
        const fileName = file.name;
        const fileType = file.type;

        // Decode base64 and save as file
        const fs = require('fs');
        const path = require('path');
        const buffer = Buffer.from(base64Data, 'base64');

        // Generate unique filename
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const extension = path.extname(fileName) || '.jpg';
        const filename = `base64-${uniqueSuffix}${extension}`;

        // Ensure uploads directory exists
        const uploadsDir = path.join(__dirname, '../../../uploads/messages');
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }

        // Save file
        const filePath = path.join(uploadsDir, filename);
        fs.writeFileSync(filePath, buffer);

        // Generate URL
        const backendUrl = process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`;
        const absoluteUrl = `${backendUrl}/uploads/messages/${filename}`;

        fileData = {
          url: absoluteUrl,
          name: fileName,
          size: buffer.length
        };
      }

      const message = await MessageService.sendMessage(
        req.user,
        receiverId,
        content,
        messageType,
        fileData
      );

      // Emit via socket if available
      if (req.app.socketServer) {
        req.app.socketServer.emitToUser(receiverId, 'newMessage', { ...message.toJSON(), timestamp: new Date() });
      }

      res.status(201).json({
        success: true,
        data: {
          message: {
            id: message.id,
            sender_id: message.sender_id,
            receiver_id: message.receiver_id,
            content: message.content,
            message_type: message.message_type,
            file_url: message.file_url,
            file_name: message.file_name,
            file_size: message.file_size,
            sent_at: message.sent_at
          }
        },
        message: 'Message sent successfully'
      });
    } catch (error) {
      if (error.message === 'Receiver not found') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      next(error);
    }
  }

  /**
   * Mark message as read
   */
  async markAsRead(req, res, next) {
    try {
      const userId = req.user.id;
      const { messageId } = req.params;

      const message = await MessageService.markAsRead(messageId, userId);

      res.json({
        success: true,
        data: { message },
        message: 'Message marked as read'
      });
    } catch (error) {
      logger.error('Mark as read error:', error);
      
      if (error.message === 'Message not found') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      if (error.message === 'Unauthorized to mark this message as read') {
        return res.status(403).json({
          success: false,
          message: error.message
        });
      }

      next(error);
    }
  }

  /**
   * Delete message
   */
  async deleteMessage(req, res, next) {
    try {
      const userId = req.user.id;
      const { messageId } = req.params;

      await MessageService.deleteMessage(messageId, userId);

      res.json({
        success: true,
        message: 'Message deleted successfully'
      });
    } catch (error) {
      logger.error('Delete message error:', error);
      
      if (error.message === 'Message not found') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      if (error.message === 'Unauthorized to delete this message') {
        return res.status(403).json({
          success: false,
          message: error.message
        });
      }

      next(error);
    }
  }

  /**
   * Get unread messages count
   */
  async getUnreadCount(req, res, next) {
    try {
      const userId = req.user.id;
      
      const result = await MessageService.getUnreadCount(userId);

      res.json({
        success: true,
        data: result,
        message: 'Unread count retrieved successfully'
      });
    } catch (error) {
      logger.error('Get unread count error:', error);
      next(error);
    }
  }

  /**
   * Search messages
   */
  async searchMessages(req, res, next) {
    try {
      const userId = req.user.id;
      const { q: query } = req.query;
      const { page = 1, limit = 20 } = req.query;

      if (!query) {
        return res.status(400).json({
          success: false,
          message: 'Search query is required'
        });
      }

      const result = await MessageService.searchMessages(userId, query, { page, limit });

      res.json({
        success: true,
        data: result,
        message: 'Messages search completed'
      });
    } catch (error) {
      logger.error('Search messages error:', error);
      next(error);
    }
  }
}

module.exports = new MessageController();
