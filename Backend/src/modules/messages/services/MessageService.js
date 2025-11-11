const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const User = require('../../users/models/User');
const logger = require('../../../config/logger');
const { Op } = require('sequelize');

class MessageService {
  /**
   * Get conversations for a user
   */
  async getConversations(userId, { page = 1, limit = 20 } = {}) {
    try {
      const offset = (page - 1) * limit;

      const conversations = await Conversation.findAll({
        where: {
          [Op.or]: [
            { user1_id: userId },
            { user2_id: userId }
          ],
          is_active: true
        },
        include: [
          {
            model: User,
            as: 'user1',
            attributes: ['id', 'name', 'role', 'avatar']
          },
          {
            model: User,
            as: 'user2',
            attributes: ['id', 'name', 'role', 'avatar']
          },
          {
            model: Message,
            as: 'lastMessage',
            attributes: ['id', 'content', 'message_type', 'sent_at', 'is_read']
          }
        ],
        order: [['last_message_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      const conversationList = conversations.map(conv => {
        const otherUser = conv.user1_id === userId ? conv.user2 : conv.user1;
        const unreadCount = conv.user1_id === userId ? conv.unread_count_user1 : conv.unread_count_user2;

        return {
          id: conv.id,
          conversationId: conv.id,
          otherUser: {
            id: otherUser.id,
            name: otherUser.name,
            role: otherUser.role,
            avatar: otherUser.avatar
          },
          lastMessage: conv.lastMessage,
          unreadCount,
          lastMessageAt: conv.last_message_at,
          createdAt: conv.created_at
        };
      });

      return {
        conversations: conversationList,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: conversationList.length,
          hasMore: conversationList.length === parseInt(limit)
        }
      };
    } catch (error) {
      logger.error('Get conversations error:', error);
      throw error;
    }
  }

  /**
   * Get messages for a conversation
   */
  async getMessages(userId, otherUserId, { page = 1, limit = 50 } = {}) {
    try {
      const offset = (page - 1) * limit;
      
      // Find the conversation between these two users
      const conversation = await Conversation.findOrCreateConversation(userId, otherUserId);
      
      if (!conversation) {
        return {
          messages: [],
          conversationId: null,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: 0,
            hasMore: false
          }
        };
      }

      const messages = await Message.findAll({
        where: {
          conversation_id: conversation.id,
          is_deleted: false
        },
        include: [
          {
            model: User,
            as: 'sender',
            attributes: ['id', 'name', 'role', 'avatar']
          }
        ],
        order: [['sent_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      return {
        messages: messages.reverse(),
        conversationId: conversation.id,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: messages.length,
          hasMore: messages.length === parseInt(limit)
        }
      };
    } catch (error) {
      logger.error('Get messages error:', error);
      throw error;
    }
  }

  /**
   * Send message via HTTP API
   */
  async sendMessage(senderId, receiverId, content, messageType = 'text', fileData = null) {
    try {
      // Check if receiver exists
      const receiver = await User.findByPk(receiverId);
      if (!receiver) {
        throw new Error('Receiver not found');
      }

      // Create or find conversation
      const conversation = await Conversation.findOrCreateConversation(senderId, receiverId);
      
      if (!conversation) {
        throw new Error('Failed to create or find conversation');
      }
      
      if (!conversation.id) {
        throw new Error('Conversation ID is null or undefined');
      }
      
      // Create message
      const message = await Message.create({
        sender_id: senderId,
        receiver_id: receiverId,
        content,
        message_type: messageType,
        file_url: fileData?.url || null,
        file_name: fileData?.name || null,
        file_size: fileData?.size || null,
        conversation_id: conversation.id
      });

      // Update conversation
      await conversation.update({
        last_message_id: message.id,
        last_message_at: message.sent_at,
        // Increment unread count for receiver
        ...(conversation.user1_id === receiverId 
          ? { unread_count_user1: conversation.unread_count_user1 + 1 }
          : { unread_count_user2: conversation.unread_count_user2 + 1 })
      });

      // Get full message data
      const fullMessage = await Message.findByPk(message.id, {
        include: [
          {
            model: User,
            as: 'sender',
            attributes: ['id', 'name', 'role']
          }
        ]
      });

      logger.info('Message sent via HTTP API', {
        messageId: message.id,
        senderId,
        receiverId,
        conversationId: conversation.id
      });

      return fullMessage;
    } catch (error) {
      logger.error('Send message error:', error);
      throw error;
    }
  }

  /**
   * Mark message as read
   */
  async markAsRead(messageId, userId) {
    try {
      const message = await Message.findByPk(messageId);
      if (!message) {
        throw new Error('Message not found');
      }

      // Only receiver can mark as read
      if (message.receiver_id !== userId) {
        throw new Error('Unauthorized to mark this message as read');
      }

      await message.markAsRead();

      // Update conversation unread count
      const conversation = await Conversation.findOne({
        where: { id: message.conversation_id }
      });

      if (conversation) {
        if (conversation.user1_id === userId) {
          await conversation.update({ unread_count_user1: 0 });
        } else {
          await conversation.update({ unread_count_user2: 0 });
        }
      }

      logger.info('Message marked as read via HTTP API', {
        messageId: message.id,
        readBy: userId
      });

      return message;
    } catch (error) {
      logger.error('Mark as read error:', error);
      throw error;
    }
  }

  /**
   * Delete message
   */
  async deleteMessage(messageId, userId) {
    try {
      const message = await Message.findByPk(messageId);
      if (!message) {
        throw new Error('Message not found');
      }

      // Only sender can delete message
      if (message.sender_id !== userId) {
        throw new Error('Unauthorized to delete this message');
      }

      await message.update({
        is_deleted: true,
        deleted_at: new Date()
      });

      logger.info('Message deleted via HTTP API', {
        messageId: message.id,
        deletedBy: userId
      });

      return true;
    } catch (error) {
      logger.error('Delete message error:', error);
      throw error;
    }
  }

  /**
   * Get unread messages count
   */
  async getUnreadCount(userId) {
    try {
      const unreadCount = await Message.count({
        where: {
          receiver_id: userId,
          is_read: false,
          is_deleted: false
        }
      });

      return { unreadCount };
    } catch (error) {
      logger.error('Get unread count error:', error);
      throw error;
    }
  }

  /**
   * Search messages
   */
  async searchMessages(userId, query, { page = 1, limit = 20 } = {}) {
    try {
      const offset = (page - 1) * limit;

      const messages = await Message.findAll({
        where: {
          [Op.or]: [
            { sender_id: userId },
            { receiver_id: userId }
          ],
          content: {
            [Op.iLike]: `%${query}%`
          },
          is_deleted: false
        },
        include: [
          {
            model: User,
            as: 'sender',
            attributes: ['id', 'name', 'role']
          },
          {
            model: User,
            as: 'receiver',
            attributes: ['id', 'name', 'role']
          }
        ],
        order: [['sent_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      return {
        messages,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: messages.length,
          hasMore: messages.length === parseInt(limit)
        }
      };
    } catch (error) {
      logger.error('Search messages error:', error);
      throw error;
    }
  }
}

module.exports = new MessageService();
