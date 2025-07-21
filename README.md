# 🏋️ Gym Management System

A comprehensive gym management solution with a secure Node.js backend and modern React Native frontend.

## 🏗️ Project Structure

```
GymManagement/
├── Backend/           # Node.js API Server
│   ├── src/          # Source code
│   ├── uploads/      # File uploads
│   ├── logs/         # Application logs
│   └── .env.example  # Environment template
└── FrontOffice/      # React Native App
    ├── src/          # Source code
    ├── assets/       # App assets
    └── package.json  # Dependencies
```

## 🚀 Features

### 📱 **Frontend (React Native)**
- Cross-platform mobile app (iOS & Android)
- Modern UI with Expo framework
- Real-time messaging with coaches
- Progress tracking and gamification
- Course booking and attendance

### 🔧 **Backend (Node.js)**
- RESTful API with Express.js
- Real-time Socket.IO messaging
- JWT authentication & role-based access
- PostgreSQL database with Sequelize ORM
- File upload support for messages
- Comprehensive security implementation
- **Waitlist system for full courses**: Users can join a waitlist if a course is full. When a spot opens, the first waitlist user gets a reservation window and email notification.
- **Automated booking reminders**: Users receive a styled email reminder 1 hour before their booked course starts.

## 🛡️ **Security Features**

- ✅ **Enterprise-level security** with maximum protection
- ✅ **No hardcoded credentials** - all environment-based
- ✅ **Secure CORS policies** with explicit origin control
- ✅ **JWT authentication** for all protected endpoints
- ✅ **Role-based access control** (Admin, Coach, Client)
- ✅ **Input validation** with Joi schemas
- ✅ **File upload security** with type and size validation
- ✅ **SQL injection protection** via Sequelize ORM

## 📋 **API Endpoints**

### 🔐 Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login

### 🏃 Course Management
- `GET /courses` - List courses (All roles)
- `POST /courses` - Create course (Admin)

### 📅 Booking System
- `POST /bookings` - Book a course (Client)
- `POST /bookings/waitlist/:course_id` - Join the waitlist for a full course (Client)
- `GET /bookings/my` - View bookings (All users)
- `POST /bookings/:booking_id/cancel` - Cancel a booking (Client)
- `POST /attendance` - QR attendance (Client)

### 🏋️ Coach Services
- `POST /hire-coach` - Request coach (Client)
- `PATCH /coach-requests/:id` - Accept/reject (Coach)
- `POST /plans` - Assign plans (Coach)
- `GET /my-plans` - View plans (Client)

### 💬 Real-time Messaging
- `POST /messages` - Send message (Client/Coach)
- `GET /messages` - Message history (Client/Coach)
- Socket.IO events for real-time communication

### 📊 Progress & Content
- `POST /progress` - Log progress (Client)
- `GET /progress` - View progress (Client)
- `GET /news` - Get news (All)
- `POST /news` - Create news (Admin)
- `GET /events` - Get events (All)
- `POST /events` - Create event (Admin)

## 🆕 **Waitlist & Booking Reminder System**

### Waitlist System
- If a course is full, users can join the waitlist using `POST /api/bookings/waitlist/:course_id`.
- When a spot opens (due to cancellation), the first waitlist user gets a 15-minute reservation window and a notification email.
- Only the reserved user can book during their window. If they don't book in time, the next waitlist user is notified.

### Booking Reminders
- Users receive a reminder email 1 hour before their booked course starts.
- The reminder is sent automatically by a background job running every 5 minutes.

## 🔧 **Installation & Setup**

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL database
- Expo CLI for React Native development

### Backend Setup

1. **Navigate to Backend directory:**
   ```bash
   cd Backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   ```bash
   cp .env.example .env
   ```
   
   **Edit `.env` with your configuration:**
   ```bash
   # Server Configuration
   PORT=3001
   NODE_ENV=development
   
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=your_database_name
   DB_USER=your_db_username
   DB_PASSWORD=your_secure_password
   
   # Security Configuration
   JWT_SECRET=your_super_secret_jwt_key_here
   FRONTEND_URL=http://localhost:3000
   UPLOAD_PATH=uploads/
   ```

4. **Generate secure JWT secret:**
   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

5. **Start the server:**
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to FrontOffice directory:**
   ```bash
   cd FrontOffice
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

## 📊 **Database Schema**

The system uses PostgreSQL with the following main entities:
- **Users** (Admin, Coach, Client roles)
- **Courses** (Gym classes and sessions)
- **Bookings** (Course reservations)
- **Messages** (Real-time communication)
- **Conversations** (Message threads)
- **Progress** (Client fitness tracking)
- **News & Events** (Content management)

## 🔒 **Security Configuration**

### Required Environment Variables
```bash
# Critical - Server won't start without these
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=stage_db
DB_USER=postgres
DB_PASSWORD=your_secure_password
JWT_SECRET=your_super_secret_jwt_key_here
UPLOAD_PATH=uploads/
```

### Production Deployment Checklist
- [ ] Set strong, unique `JWT_SECRET` (64+ characters)
- [ ] Configure `FRONTEND_URL` to actual domain
- [ ] Set `NODE_ENV=production`
- [ ] Use secure database credentials
- [ ] Enable SSL/HTTPS
- [ ] Set up monitoring and logging
- [ ] Configure proper file permissions
- [ ] Review CORS settings

## 🎯 **Technology Stack**

### Backend
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Database:** PostgreSQL with Sequelize ORM
- **Authentication:** JWT tokens
- **Real-time:** Socket.IO
- **Validation:** Joi
- **Security:** Helmet, CORS, bcrypt
- **File Upload:** Multer
- **Logging:** Winston

### Frontend
- **Framework:** React Native with Expo
- **Navigation:** React Navigation
- **State Management:** Context API / Redux
- **HTTP Client:** Axios
- **Real-time:** Socket.IO client

## 📝 **Development**

### Available Scripts (Backend)
```bash
npm run dev      # Start development server with nodemon
npm start        # Start production server
npm test         # Run tests
```

### Available Scripts (Frontend)
```bash
npm start        # Start Expo development server
npm run android  # Run on Android emulator
npm run ios      # Run on iOS simulator
npm run build    # Build for production
```

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🏆 **Status**

**✅ PRODUCTION-READY with ENTERPRISE-LEVEL SECURITY**

This gym management system is fully secure and ready for production deployment with maximum security implementation.

---

**Built with ❤️ for modern gym management**
