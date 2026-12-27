# Gym Management System Backend

A comprehensive, modular monolith backend for gym management built with Node.js, Express, and PostgreSQL. Features a complete invitation-based user registration system with role-based access control, real-time messaging, and email integration.

## 🏗️ Architecture

This project follows a **Modular Monolith** architecture pattern, organizing code into distinct modules while maintaining a single deployable unit. The system implements a secure invitation-based registration workflow for both clients and coaches.

### Project Structure

```
src/
├── config/
│   ├── database.js         # Database configuration & connection
│   ├── constants.js        # Application constants
│   └── logger.js           # Winston logger setup
├── middleware/
│   └── errorHandler.js     # Global error handling middleware
├── services/
│   └── EmailService.js     # Email service with Gmail SMTP
├── modules/
│   ├── auth/
│   │   ├── controllers/    # Authentication controllers
│   │   ├── services/       # Authentication business logic
│   │   ├── routes/         # Authentication routes  
│   │   ├── models/         # InvitationToken model
│   │   ├── middleware/     # Auth & role middleware
│   │   └── validators/     # Authentication validation schemas
│   ├── users/
│   │   ├── models/         # User base model with role inheritance
│   │   └── routes/         # User routes (health check)
│   ├── clients/
│   │   ├── models/         # Client model (extends User)
│   │   ├── controllers/    # Client invitation controllers
│   │   ├── services/       # Client invitation business logic
│   │   ├── routes/         # Client invitation routes
│   │   └── validators/     # Client validation schemas
│   ├── coaches/
│   │   ├── models/         # Coach model (extends User) + CoachRequest
│   │   ├── services/       # Coach invitation business logic  
│   │   └── routes/         # Coach invitation routes
│   ├── courses/
│   │   └── routes/         # Course routes (placeholder)
│   └── messages/
│       ├── controllers/    # Message controllers
│       ├── routes/         # Message routes with file upload
│       └── models/         # Message models
├── socket/
│   └── socketServer.js     # Socket.IO real-time messaging
└── tests/                  # Test files
```
├── utils/                 # Utility functions
├── database/              # Database migrations & seeds
└── tests/                 # Test files
```

## 🚀 Features

### 🔐 Authentication & Security
- **JWT-based Authentication**: Secure token-based authentication with refresh tokens
- **Role-based Access Control**: Admin, Coach, and Client roles with specific permissions
- **Invitation-based Registration**: Secure invitation system for both clients and coaches
- **Password Security**: bcrypt hashing with smart double-hashing prevention
- **Token Validation**: Secure invitation tokens with expiration and single-use enforcement

### 👥 User Management
- **Admin Dashboard**: Full system administration capabilities
- **Client Invitation System**: Paper form registration workflow with email invitations
- **Coach Invitation System**: Detailed coach onboarding with specialties and profile data
- **User Profiles**: Comprehensive user profile management with inheritance pattern
- **Account Security**: Account blocking, password management, and session control

### 📧 Email Integration
- **Gmail SMTP Integration**: Production-ready email service with Gmail integration
- **Invitation Emails**: Beautifully designed HTML email templates for invitations
- **Email Testing**: Admin-only email service testing and validation endpoints
- **Responsive Templates**: Mobile-friendly email templates with gym branding

### 💬 Real-time Communication
- **Socket.IO Integration**: Real-time messaging between users
- **File Upload Support**: Message attachments with file type validation
- **Message Management**: Conversation threads, read receipts, and message search
- **Online Status**: Real-time user presence and connection management

### 🏗️ Technical Features
- **Modular Architecture**: Clean separation of concerns with module-based structure
- **Database Management**: PostgreSQL with Sequelize ORM and proper migrations
- **Error Handling**: Comprehensive error handling with structured responses
- **Input Validation**: Joi-based request validation with detailed error messages
- **Logging**: Winston logging with file and console output
- **CORS Security**: Configurable CORS with environment-specific settings

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.x
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT with bcrypt password hashing
- **Real-time**: Socket.IO for messaging
- **Email**: Nodemailer with Gmail SMTP
- **Validation**: Joi for request validation
- **Security**: Helmet, CORS, input sanitization
- **Logging**: Winston with Morgan
- **File Upload**: Multer with configurable storage
- **UUID**: uuid v4 for unique identifiers

## 📦 Installation & Setup

### Prerequisites
- Node.js 18 or higher
- PostgreSQL 12 or higher
- Gmail account for SMTP (or other email service)

### 1. Clone and Install
```bash
cd Backend
npm install
```

### 2. Database Setup
```bash
# Create PostgreSQL database
createdb stage_db

# Or using psql
psql -U postgres
CREATE DATABASE stage_db;
\q
```

### 3. Environment Configuration
Copy `.env.example` to `.env` and update with your configuration:

```env
# Server Configuration
NODE_ENV=development
PORT=3001

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_database_password
DB_NAME=stage_db

# JWT Configuration
JWT_SECRET=your_super_secure_jwt_secret_key_here
JWT_EXPIRES_IN=7d

# Email Configuration (Gmail SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Frontend URL (for CORS and email links)
FRONTEND_URL=http://localhost:3000

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
```

### 4. Create Admin User
```bash
node setup-admin.js
```

This will create an admin user with:
- **Email**: `admin@gym.com`
- **Password**: `admin123`

### 5. Start the Server
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3001`

## 🔗 API Endpoints

### System Health
- `GET /health` - System health check with Socket.IO stats

### Authentication
- `POST /api/auth/login` - User login (admin/client/coach)
- `GET /api/auth/profile` - Get authenticated user profile
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/logout` - User logout

### Admin Invitation Management
- `POST /api/clients/invite` - Create client invitation (admin only)
- `GET /api/clients/invitations` - Get active client invitations (admin only)
- `POST /api/coaches/invite` - Create coach invitation (admin only)
- `GET /api/coaches/pending-invitations` - Get pending coach invitations (admin only)
- `DELETE /api/coaches/invitations/:id` - Cancel coach invitation (admin only)

### Client Registration Flow
- `GET /api/clients/validate-invitation/:token` - Validate client invitation token
- `POST /api/clients/register/:token` - Register client from invitation

### Coach Registration Flow  
- `GET /api/coaches/validate-invitation/:token` - Validate coach invitation token
- `POST /auth/register/coach/:token` - Register coach from invitation

### Email Testing (Admin Only)
- `GET /api/email/test-connection` - Test email service connection
- `POST /api/email/send-test` - Send test email

### Real-time Messaging (Authenticated Users)
- `GET /api/messages/conversations` - Get user conversations
- `GET /api/messages/conversation/:otherUserId` - Get messages with specific user
- `POST /api/messages/send` - Send message (with optional file upload)
- `PATCH /api/messages/:messageId/read` - Mark message as read
- `DELETE /api/messages/:messageId` - Delete message
- `GET /api/messages/unread-count` - Get unread messages count
- `GET /api/messages/search?query=term` - Search messages

### Module Health Checks
- `GET /api/users/health` - Users module status
- `GET /api/courses/health` - Courses module status  
- `GET /api/messages/health` - Messages module status

## 🔐 Authentication & Authorization

### Authentication Flow
All protected routes require a Bearer token in the Authorization header:

```bash
Authorization: Bearer <jwt_token>
```

### User Roles & Permissions

#### **Admin** 
- Full system access and management
- Create client and coach invitations
- Manage all users and system settings
- Access email testing and system monitoring
- View all conversations and system statistics

#### **Coach**
- Manage assigned courses and sessions
- View client progress and attendance
- Communicate with clients via messaging system
- Access coach-specific dashboard and tools

#### **Client** 
- Book courses and manage personal schedule
- Track personal progress and achievements
- Communicate with coaches and staff
- Access client-specific features and content

### Registration Workflow

#### Client Registration
1. Admin receives paper registration form
2. Admin creates invitation via `POST /api/clients/invite`
3. Client receives email with registration link
4. Client completes registration via `POST /api/clients/register/:token`
5. Email automatically extracted from invitation token

#### Coach Registration  
1. Admin creates coach invitation via `POST /api/coaches/invite`
2. Coach receives email with registration link and profile details
3. Coach completes registration via `POST /auth/register/coach/:token`
4. Email and initial profile data automatically extracted from invitation

## 📝 API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "role": "client"
    },
    "token": "jwt_token_here"
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information"
}
```

### Validation Error Response
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ]
}
```

## 🧪 Testing & Development

### Manual API Testing
Use the admin credentials to test the system:

```bash
# Login as admin
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gym.com","password":"admin123"}'

# Create client invitation
curl -X POST http://localhost:3001/api/clients/invite \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"client@example.com"}'

# Test email service
curl -X GET http://localhost:3001/api/email/test-connection \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Available Scripts
```bash
# Development with auto-reload
npm run dev

# Production start
npm start

# Run tests: create the database once, then run them.
# They drop all tables of that database; TEST_DB_NAME changes its name.
createdb gym_management_test
npm test

# Database migration (when implemented) 
npm run db:migrate

# Database seeding (when implemented)
npm run db:seed
```

## 📊 Database Models

### User Model (Base)
- **Base user entity** with role-based inheritance
- **Password security** with bcrypt hashing and smart double-hash prevention
- **Role management** supporting Admin, Coach, and Client roles
- **Account features** including blocking, last connection tracking
- **UUID-based** primary keys for enhanced security

### Client Model (extends User)
- **Personal information** including phone, gender, birth date
- **Identification** with CIN number storage
- **Gym membership** specific features and preferences
- **Inherits** all User model capabilities

### Coach Model (extends User)
- **Professional profile** with specialties and experience
- **Schedule management** and availability tracking
- **Client assignment** and progress monitoring capabilities
- **Administrative features** including blocking/activation

### InvitationToken Model
- **Secure token generation** with expiration management
- **Role-specific invitations** for clients and coaches
- **JSONB metadata storage** for invitation-specific data
- **Single-use enforcement** with automatic cleanup
- **Email integration** with template support

### Message Model (Real-time Communication)
- **User-to-user messaging** with sender/receiver relationships
- **File attachment support** with configurable upload limits
- **Read status tracking** and delivery confirmation
- **Search capabilities** and conversation threading
- **Real-time updates** via Socket.IO integration

## 🔧 Development Guide

### Adding a New Module

1. **Create module structure**:
   ```bash
   mkdir -p src/modules/newModule/{models,controllers,services,routes,validators}
   ```

2. **Implement core components**:
   - **Models**: Define Sequelize models with proper relationships
   - **Controllers**: Handle HTTP requests and responses  
   - **Services**: Business logic and data processing
   - **Routes**: Define API endpoints and middleware
   - **Validators**: Joi schemas for request validation

3. **Register module routes** in `server.js`:
   ```javascript
   const newModuleRoutes = require('./src/modules/newModule/routes/newModuleRoutes');
   app.use('/api/newModule', newModuleRoutes);
   ```

### Database Management

The system automatically creates and manages database tables using Sequelize. Models are synchronized on startup with proper relationships and constraints.

### Email Template Customization

Email templates are located in the respective service files and can be customized with:
- **HTML templates** for rich email formatting
- **Plain text fallbacks** for accessibility
- **Dynamic content** injection with user/invitation data
- **Responsive design** for mobile compatibility

## 🚀 Production Deployment

### Environment Variables
Ensure all production environment variables are properly configured:

```env
NODE_ENV=production
PORT=3001

# Database (use production credentials)
DB_HOST=your-prod-db-host
DB_USER=your-prod-db-user  
DB_PASSWORD=your-secure-db-password

# Security (use strong secrets)
JWT_SECRET=your-super-secure-jwt-secret-256-bits-minimum

# Email (production email service)
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your-production-email@gmail.com
EMAIL_PASS=your-production-app-password

# Frontend (production URL)
FRONTEND_URL=https://your-production-frontend.com
```

### Security Considerations
- Use strong JWT secrets (256+ bits)
- Enable HTTPS in production
- Configure proper CORS origins
- Use environment-specific database credentials
- Enable email service rate limiting
- Implement proper logging and monitoring

### Health Monitoring
```bash
# Check system health
curl https://your-api.com/health

# Monitor real-time connections
curl https://your-api.com/api/messages/health
```

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For support, please contact the development team or create an issue in the repository.
