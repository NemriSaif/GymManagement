const { Server } = require('socket.io');
const socketAuthMiddleware = require('./middleware/auth');
const MessageHandler = require('./handlers/messageHandler');
const logger = require('../config/logger');

class SocketServer {
  constructor(httpServer) {
    // Configure CORS for Socket.IO
    const allowedOrigins = process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',') : false;
    
    // Development fallback
    let corsOrigin = allowedOrigins;
    if (!allowedOrigins && process.env.NODE_ENV === 'development') {
      corsOrigin = ['http://localhost:3000', 'http://localhost:3001'];
      logger.warn('🔧 Development mode: Socket.IO allowing localhost origins');
    } else if (!allowedOrigins) {
      logger.error('❌ FRONTEND_URL not set - Socket.IO CORS will block all origins');
      corsOrigin = false;
    }

    this.io = new Server(httpServer, {
      cors: {
        origin: corsOrigin,
        methods: ["GET", "POST"],
        credentials: true
      },
      transports: ['websocket', 'polling']
    });

    this.messageHandler = new MessageHandler(this.io);
    this.setupMiddleware();
    this.setupEventHandlers();
    this.setupEventLogger();
  }

  /**
   * Setup middleware
   */
  setupMiddleware() {
    // Authentication middleware
    this.io.use(socketAuthMiddleware);
    
    logger.info('Socket.IO middleware configured');
  }

  /**
   * Setup event handlers
   */
  setupEventHandlers() {
    this.io.on('connection', async (socket) => {
      try {
        await this.messageHandler.handleConnection(socket);
      } catch (error) {
        logger.error('Socket connection error:', {
          error: error.message,
          socketId: socket.id
        });
        socket.disconnect();
      }
    });

    // Handle general events
    this.io.on('connect_error', (error) => {
      logger.error('Socket connection error:', error);
    });

    logger.info('Socket.IO event handlers configured');
  }

  /**
   * Setup event logger for debugging
   */
  setupEventLogger() {
    if (process.env.NODE_ENV === 'development') {
      this.io.on('connection', (socket) => {
        const events = [
          'connect',
          'disconnect',
          'error',
          'sendMessage',
          'messageReceived',
          'typing',
          'stopTyping',
          'markAsRead',
          'getMessages',
          'getConversations'
        ];

        events.forEach(event => {
          socket.on(event, (data) => {
            logger.debug(`Socket event: ${event}`, {
              socketId: socket.id,
              userId: socket.user?.id,
              data: event === 'sendMessage' ? { ...data, content: data?.content?.substring(0, 50) + '...' } : data
            });
          });
        });
      });
    }
  }

  /**
   * Get Socket.IO instance
   */
  getIO() {
    return this.io;
  }

  /**
   * Get message handler
   */
  getMessageHandler() {
    return this.messageHandler;
  }

  /**
   * Emit to specific user
   */
  emitToUser(userId, event, data) {
    this.io.to(`user_${userId}`).emit(event, data);
  }

  /**
   * Emit to all users with specific role
   */
  emitToRole(role, event, data) {
    const onlineUsers = this.messageHandler.getOnlineUsers();
    const roleUsers = onlineUsers.filter(user => user.role === role);
    
    roleUsers.forEach(user => {
      this.emitToUser(user.id, event, data);
    });
  }

  /**
   * Broadcast to all connected users
   */
  broadcast(event, data) {
    this.io.emit(event, data);
  }

  /**
   * Get online users count
   */
  getOnlineUsersCount() {
    return this.messageHandler.getOnlineUsers().length;
  }

  /**
   * Get server stats
   */
  getStats() {
    return {
      connectedSockets: this.io.engine.clientsCount,
      onlineUsers: this.getOnlineUsersCount(),
      activeRooms: this.io.sockets.adapter.rooms.size,
      timestamp: new Date()
    };
  }
}

module.exports = SocketServer;
