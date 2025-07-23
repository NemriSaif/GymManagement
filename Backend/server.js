const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const http = require('http');
require('dotenv').config();
const cron = require('node-cron');

// Import configurations
const { connectDatabase } = require('./src/config/database');
const logger = require('./src/config/logger');
const { PORT } = require('./src/config/constants');

// Import Socket.IO server
const SocketServer = require('./src/socket/socketServer');

// Import middleware
const errorHandler = require('./src/middleware/errorHandler');

// Import routes
const authRoutes = require('./src/modules/auth/routes/authRoutes');
const userRoutes = require('./src/modules/users/routes/userRoutes');
const clientRoutes = require('./src/modules/clients/routes/clientRoutes');
const courseRoutes = require('./src/modules/courses/routes/courseRoutes');
const messageRoutes = require('./src/modules/messages/routes/messageRoutes');
const coachRoutes = require('./src/modules/coaches/routes/coachRoutes');
const emailTestRoutes = require('./src/routes/emailTestRoutes');
const bookingRoutes = require('./src/modules/bookings/routes/bookingRoutes');
const { processExpiredReservations } = require('./src/modules/bookings/services/waitlistReservationJob');
const { processBookingReminders } = require('./src/modules/bookings/services/bookingReminderJob');
const eventRoutes = require('./src/modules/events/routes/eventRoutes');
const newsRoutes = require('./src/modules/news/routes/newsRoutes');
const { processEventScheduledPublishing } = require('./src/modules/events/services/eventPublishJob');
const { processNewsScheduledPublishing } = require('./src/modules/news/services/newsPublishJob');
const { defineAssociations } = require('./src/database/associations');
const workoutPlanRoutes = require('./src/modules/workoutPlans/routes');
const dietPlanRoutes = require('./src/modules/dietPlans/routes');

const app = express();

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO server
const socketServer = new SocketServer(server);

// Make socket server available in routes
app.socketServer = socketServer;

// Security middleware
app.use(helmet());

// CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',') : false,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200
};

if (!process.env.FRONTEND_URL) {
  console.warn('⚠️  WARNING: FRONTEND_URL not set - CORS will block all origins in production');
  if (process.env.NODE_ENV === 'development') {
    corsOptions.origin = ['http://localhost:3000', 'http://localhost:3001'];
    console.log('🔧 Development mode: Allowing localhost origins');
  }
}

app.use(cors(corsOptions));

// Logging middleware
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));

// Body parsing middleware
const jsonLimit = process.env.JSON_LIMIT || '10mb';
app.use(express.json({ limit: jsonLimit }));
app.use(express.urlencoded({ extended: true, limit: jsonLimit }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/health', (req, res) => {
  const socketStats = socketServer.getStats();
  
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.npm_package_version || '1.0.0',
    socket: {
      enabled: true,
      connectedSockets: socketStats.connectedSockets,
      onlineUsers: socketStats.onlineUsers,
      activeRooms: socketStats.activeRooms
    },
    features: [
      'REST API',
      'Socket.IO Real-time messaging',
      'JWT Authentication',
      'Role-based Access Control',
      'File Upload Support',
      'Database Integration'
    ]
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/coaches', coachRoutes);
app.use('/api/email', emailTestRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/workout-plans', workoutPlanRoutes);
app.use('/api/diet-plans', dietPlanRoutes);

// Schedule waitlist reservation job to run every minute
cron.schedule('* * * * *', async () => {
  try {
    await processExpiredReservations();
  } catch (e) {
    logger.error('Waitlist reservation job error:', e);
  }
});

// Schedule booking reminder job to run every 5 minutes
cron.schedule('*/5 * * * *', async () => {
  try {
    await processBookingReminders();
  } catch (e) {
    logger.error('Booking reminder job error:', e);
  }
});

// Schedule event publish job to run every minute
cron.schedule('* * * * *', async () => {
  try {
    await processEventScheduledPublishing();
  } catch (e) {
    logger.error('Event publish job error:', e);
  }
});
// Schedule news publish job to run every minute
cron.schedule('* * * * *', async () => {
  try {
    await processNewsScheduledPublishing();
  } catch (e) {
    logger.error('News publish job error:', e);
  }
});

// After all routes and models are imported, before starting the server:
defineAssociations();

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
async function startServer() {
  try {
    // Connect to database
    await connectDatabase();
    
    // Start listening
    server.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT}`);
      logger.info(`🔗 Health check: http://localhost:${PORT}/health`);
      logger.info(`📚 API base URL: http://localhost:${PORT}/api`);
      logger.info(`🔌 Socket.IO enabled on port ${PORT}`);
      logger.info(`🔐 Environment: ${process.env.NODE_ENV || 'development'}`);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      logger.info('SIGTERM received, shutting down gracefully');
      server.close(() => {
        logger.info('Process terminated');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      logger.info('SIGINT received, shutting down gracefully');
      server.close(() => {
        logger.info('Process terminated');
        process.exit(0);
      });
    });

  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();

module.exports = app;
