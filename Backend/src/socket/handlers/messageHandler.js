const Message = require('../../modules/messages/models/Message');
const Conversation = require('../../modules/messages/models/Conversation');
const User = require('../../modules/users/models/User');
const CoachRequest = require('../../modules/coaches/models/CoachRequest');
const logger = require('../../config/logger');
const { Op } = require('sequelize');

class MessageHandler {
  constructor(io) {
    this.io = io;
    this.activeUsers = new Map(); // Track active users and their socket IDs
    this.typingUsers = new Map(); // Track typing users
  }

  /**
   * Handle new socket connection
   */
  async handleConnection(socket) {
    const user = socket.user;
    
    // Add user to active users
    this.activeUsers.set(user.id, {
      socketId: socket.id,
      user: user,
      lastSeen: new Date()
    });

    // Join user to their personal room
    socket.join(`user_${user.id}`);
    
    // Emit user online status
    socket.broadcast.emit('userOnline', {
      userId: user.id,
      userName: user.name,
      timestamp: new Date()
    });

    logger.info('User connected to socket', {
      userId: user.id,
      socketId: socket.id,
      activeUsers: this.activeUsers.size
    });

    // Add catch-all event listener for debugging
    socket.onAny((event, ...args) => {
      console.log('SOCKET EVENT RECEIVED:', event, args);
    });
    // Register sendMessage event
    socket.on('sendMessage', async (data) => {
      console.log('DEBUG: sendMessage event received', data);
      await this.handleSendMessage(socket, data);
    });

    // Handle typing events
    socket.on('typing', (data) => {
      console.log('DEBUG: typing event received', data);
      this.handleTyping(socket, data);
    });

    socket.on('stopTyping', (data) => {
      console.log('DEBUG: stopTyping event received', data);
      this.handleStopTyping(socket, data);
    });

    // Handle message read
    socket.on('markAsRead', async (data) => {
      await this.handleMarkAsRead(socket, data);
    });

    // Handle getting conversation history
    socket.on('getMessages', async (data) => {
      await this.handleGetMessages(socket, data);
    });

    // Handle getting conversations list
    socket.on('getConversations', async () => {
      await this.handleGetConversations(socket);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      this.handleDisconnection(socket);
    });
  }

  /**
   * Handle sending a message
   */
  async handleSendMessage(socket, data) {
    // If data is a string, try to parse it as JSON
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch (e) {
        socket.emit('messageError', { error: 'Invalid message payload', timestamp: new Date() });
        return;
      }
    }
    try {
      const { receiverId, content, messageType = 'text', fileUrl = null, fileName = null, fileSize = null } = data;
      const senderId = socket.user.id;
      console.log('DEBUG: handleSendMessage called', { user: socket.user, data });
      // Validate input
      if (!receiverId || !content) {
        socket.emit('messageError', { error: 'Receiver ID and content are required', timestamp: new Date() });
        return;
      }
      // Check if receiver exists
      const receiver = await User.findByPk(receiverId);
      if (!receiver) {
        socket.emit('messageError', { error: 'Receiver not found', timestamp: new Date() });
        return;
      }
      // Restrict messaging to accepted coach-client pairs unless sender is admin
      if (socket.user.role !== 'admin') {
        const senderRole = socket.user.role;
        const receiverRole = receiver.role;
        let allowed = true;
        if (
          (senderRole === 'client' && receiverRole === 'coach') ||
          (senderRole === 'coach' && receiverRole === 'client')
        ) {
          let clientId, coachId;
          if (senderRole === 'client') {
            clientId = senderId;
            coachId = receiverId;
          } else {
            clientId = receiverId;
            coachId = senderId;
          }
          const request = await CoachRequest.findOne({
            where: { client_id: clientId, coach_id: coachId, status: 'accepted' }
          });
          if (!request) {
            allowed = false;
          }
        }
        if (!allowed) {
          socket.emit('messageError', {
            error: 'You can only message this user after your coach request is accepted.',
            timestamp: new Date()
          });
          return;
        }
      }
      // Create or find conversation
      const conversation = await Conversation.findOrCreateConversation(senderId, receiverId);
      // Create message
      const message = await Message.create({
        sender_id: senderId,
        receiver_id: receiverId,
        content,
        message_type: messageType,
        file_url: fileUrl,
        file_name: fileName,
        file_size: fileSize,
        conversation_id: conversation.id // Use UUID
      });
      // Update conversation
      await conversation.update({
        last_message_id: message.id,
        last_message_at: message.sent_at,
        ...(conversation.user1_id === receiverId
          ? { unread_count_user1: conversation.unread_count_user1 + 1 }
          : { unread_count_user2: conversation.unread_count_user2 + 1 })
      });
      // Get full message data with sender info
      const fullMessage = await Message.findByPk(message.id, {
        include: [{ model: User, as: 'sender', attributes: ['id', 'name', 'role'] }]
      });
      // Emit to sender
      socket.emit('messageSent', { ...fullMessage.toJSON(), timestamp: new Date() });
      // Emit to receiver if online
      const receiverSocket = this.activeUsers.get(receiverId);
      if (receiverSocket) {
        this.io.to(receiverSocket.socketId).emit('messageReceived', { ...fullMessage.toJSON(), timestamp: new Date() });
      }
      this.io.to(`user_${receiverId}`).emit('newMessage', { ...fullMessage.toJSON(), timestamp: new Date() });
      console.log('DEBUG: Message sent and saved', { messageId: message.id });
    } catch (error) {
      console.error('Send message error:', error);
      socket.emit('messageError', { error: error.message, timestamp: new Date() });
    }
  }

  /**
   * Handle typing event
   */
  handleTyping(socket, data) {
    const { receiverId } = data;
    const senderId = socket.user.id;

    if (!receiverId) return;

    // Add to typing users
    const typingKey = `${senderId}_${receiverId}`;
    this.typingUsers.set(typingKey, {
      senderId,
      receiverId,
      timestamp: new Date()
    });

    // Emit to receiver if online
    const receiverSocket = this.activeUsers.get(receiverId);
    if (receiverSocket) {
      this.io.to(receiverSocket.socketId).emit('userTyping', {
        senderId,
        senderName: socket.user.name,
        timestamp: new Date()
      });
    }

    logger.debug('User typing', { senderId, receiverId });
  }

  /**
   * Handle stop typing event
   */
  handleStopTyping(socket, data) {
    const { receiverId } = data;
    const senderId = socket.user.id;

    if (!receiverId) return;

    // Remove from typing users
    const typingKey = `${senderId}_${receiverId}`;
    this.typingUsers.delete(typingKey);

    // Emit to receiver if online
    const receiverSocket = this.activeUsers.get(receiverId);
    if (receiverSocket) {
      this.io.to(receiverSocket.socketId).emit('userStoppedTyping', {
        senderId,
        timestamp: new Date()
      });
    }

    logger.debug('User stopped typing', { senderId, receiverId });
  }

  /**
   * Handle mark message as read
   */
  async handleMarkAsRead(socket, data) {
    try {
      const { messageId } = data;
      const userId = socket.user.id;

      const message = await Message.findByPk(messageId);
      if (!message) {
        socket.emit('messageError', {
          error: 'Message not found',
          timestamp: new Date()
        });
        return;
      }

      // Only receiver can mark as read
      if (message.receiver_id !== userId) {
        socket.emit('messageError', {
          error: 'Unauthorized to mark this message as read',
          timestamp: new Date()
        });
        return;
      }

      await message.markAsRead();

      // Update conversation unread count
      const conversation = await Conversation.findOne({
        where: { conversation_id: message.conversation_id }
      });

      if (conversation) {
        if (conversation.user1_id === userId) {
          await conversation.update({ unread_count_user1: 0 });
        } else {
          await conversation.update({ unread_count_user2: 0 });
        }
      }

      // Emit to sender
      const senderSocket = this.activeUsers.get(message.sender_id);
      if (senderSocket) {
        this.io.to(senderSocket.socketId).emit('messageRead', {
          messageId: message.id,
          readAt: message.read_at,
          readBy: userId,
          timestamp: new Date()
        });
      }

      logger.info('Message marked as read', {
        messageId: message.id,
        readBy: userId
      });

    } catch (error) {
      logger.error('Mark as read error:', {
        error: error.message,
        userId: socket.user.id,
        data
      });
      
      socket.emit('messageError', {
        error: 'Failed to mark message as read',
        timestamp: new Date()
      });
    }
  }

  /**
   * Handle get messages for a conversation
   */
  async handleGetMessages(socket, data) {
    try {
      const { otherUserId, page = 1, limit = 50 } = data;
      const userId = socket.user.id;

      const offset = (page - 1) * limit;
      const conversationId = Message.generateConversationId(userId, otherUserId);

      const messages = await Message.findAll({
        where: {
          conversation_id: conversationId,
          is_deleted: false
        },
        include: [
          {
            model: User,
            as: 'sender',
            attributes: ['id', 'name', 'role']
          }
        ],
        order: [['sent_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      socket.emit('messagesLoaded', {
        messages: messages.reverse(),
        conversationId,
        page: parseInt(page),
        hasMore: messages.length === parseInt(limit),
        timestamp: new Date()
      });

    } catch (error) {
      logger.error('Get messages error:', {
        error: error.message,
        userId: socket.user.id,
        data
      });
      
      socket.emit('messageError', {
        error: 'Failed to load messages',
        timestamp: new Date()
      });
    }
  }

  /**
   * Handle get conversations list
   */
  async handleGetConversations(socket) {
    try {
      const userId = socket.user.id;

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
            attributes: ['id', 'name', 'role']
          },
          {
            model: User,
            as: 'user2',
            attributes: ['id', 'name', 'role']
          },
          {
            model: Message,
            as: 'lastMessage',
            attributes: ['id', 'content', 'message_type', 'sent_at', 'is_read']
          }
        ],
        order: [['last_message_at', 'DESC']]
      });

      const conversationList = conversations.map(conv => {
        const otherUser = conv.user1_id === userId ? conv.user2 : conv.user1;
        const unreadCount = conv.user1_id === userId ? conv.unread_count_user1 : conv.unread_count_user2;

        return {
          id: conv.id,
          conversationId: conv.conversation_id,
          otherUser: {
            id: otherUser.id,
            name: otherUser.name,
            role: otherUser.role,
            isOnline: this.activeUsers.has(otherUser.id)
          },
          lastMessage: conv.lastMessage,
          unreadCount,
          lastMessageAt: conv.last_message_at
        };
      });

      socket.emit('conversationsLoaded', {
        conversations: conversationList,
        timestamp: new Date()
      });

    } catch (error) {
      logger.error('Get conversations error:', {
        error: error.message,
        userId: socket.user.id
      });
      
      socket.emit('messageError', {
        error: 'Failed to load conversations',
        timestamp: new Date()
      });
    }
  }

  /**
   * Handle socket disconnection
   */
  handleDisconnection(socket) {
    const user = socket.user;
    
    // Remove user from active users
    this.activeUsers.delete(user.id);
    
    // Remove from typing users
    for (const [key, value] of this.typingUsers.entries()) {
      if (value.senderId === user.id) {
        this.typingUsers.delete(key);
      }
    }

    // Emit user offline status
    socket.broadcast.emit('userOffline', {
      userId: user.id,
      userName: user.name,
      timestamp: new Date()
    });

    logger.info('User disconnected from socket', {
      userId: user.id,
      socketId: socket.id,
      activeUsers: this.activeUsers.size
    });
  }

  /**
   * Get online users
   */
  getOnlineUsers() {
    return Array.from(this.activeUsers.values()).map(userData => ({
      id: userData.user.id,
      name: userData.user.name,
      role: userData.user.role,
      lastSeen: userData.lastSeen
    }));
  }
}

module.exports = MessageHandler;
