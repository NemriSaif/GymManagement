# Gym Management System Backend

A comprehensive, modular monolith backend for gym management built with Node.js, Express, and PostgreSQL.

## 🏗️ Architecture

This project follows a **Modular Monolith** architecture pattern, organizing code into distinct modules while maintaining a single deployable unit.

### Project Structure

```
src/
├── config/
│   ├── database.js         # Database configuration
│   ├── constants.js        # Application constants
│   └── logger.js           # Winston logger setup
├── middleware/
│   ├── auth.js            # Authentication middleware
│   ├── validation.js      # Request validation middleware
│   ├── upload.js          # File upload middleware
│   └── errorHandler.js    # Error handling middleware
├── modules/
│   ├── auth/
│   │   ├── controllers/   # Authentication controllers
│   │   ├── services/      # Authentication business logic
│   │   ├── routes/        # Authentication routes
│   │   └── validators/    # Authentication validation schemas
│   ├── users/
│   │   ├── models/        # User, Client models
│   │   ├── controllers/   # User management controllers
│   │   ├── services/      # User business logic
│   │   └── routes/        # User routes
│   ├── coaches/
│   │   ├── models/        # Coach model
│   │   ├── controllers/   # Coach management
│   │   ├── services/      # Coach business logic
│   │   └── routes/        # Coach routes
│   ├── courses/
│   │   ├── models/        # Course model
│   │   ├── controllers/   # Course management
│   │   ├── services/      # Course business logic
│   │   └── routes/        # Course routes
│   ├── bookings/          # Booking management
│   ├── attendance/        # Attendance tracking
│   ├── gamification/      # Loyalty points & achievements
│   ├── messages/          # Internal messaging
│   ├── workoutPlans/      # Workout plan management
│   ├── dietPlans/         # Diet plan management
│   ├── news/              # News & announcements
│   └── events/            # Event management
├── utils/                 # Utility functions
├── database/              # Database migrations & seeds
└── tests/                 # Test files
```

## 🚀 Features

### Core Features
- 🔐 **Authentication & Authorization**: JWT-based auth with role-based access control
- 👥 **User Management**: Admin, Coach, and Client roles with specific permissions
- 🏃 **Course Management**: Create and manage fitness classes and training sessions
- 📅 **Booking System**: Course booking with capacity management
- 📊 **Attendance Tracking**: Track member attendance and participation
- 🎯 **Gamification**: Loyalty points and achievement system
- 💬 **Messaging**: Internal communication between users
- 📋 **Workout Plans**: Personalized workout plan management
- 🍽️ **Diet Plans**: Nutritional guidance and meal planning
- 📰 **News & Events**: Gym announcements and event management

### Technical Features
- 📱 **RESTful API**: Well-structured REST endpoints
- 🔒 **Security**: Helmet, CORS, input validation, and sanitization
- 📝 **Logging**: Comprehensive logging with Winston
- 🧪 **Testing**: Jest and Supertest for unit and integration tests
- 📚 **Documentation**: Swagger/OpenAPI documentation
- 🚀 **Performance**: Connection pooling and optimized queries

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.x
- **Database**: PostgreSQL
- **ORM**: Sequelize
- **Authentication**: JWT
- **Validation**: Joi
- **Security**: Helmet, CORS, bcryptjs
- **Logging**: Winston, Morgan
- **Testing**: Jest, Supertest
- **File Upload**: Multer
- **Email**: Nodemailer

## 📦 Installation

1. **Clone and navigate to the project**
   ```bash
   cd Backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Update `.env` with your configuration:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=your_password
   DB_NAME=gym_management
   JWT_SECRET=your_jwt_secret_key
   ```

4. **Set up PostgreSQL database**
   ```bash
   createdb stage_db
   ```

5. **Run migrations**
   ```bash
   npm run db:migrate
   ```

6. **Start the server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token

### Users
- `GET /api/users` - Get all users (admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (admin only)

### Courses
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create course (coach/admin)
- `GET /api/courses/:id` - Get course by ID
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course

### Bookings
- `POST /api/bookings` - Book a course
- `GET /api/bookings` - Get user's bookings
- `DELETE /api/bookings/:id` - Cancel booking

## 🔐 Authentication

All protected routes require a Bearer token:

```
Authorization: Bearer <jwt_token>
```

### User Roles
- **Admin**: Full system access
- **Coach**: Manage courses, view client progress
- **Client**: Book courses, view personal data

## 📝 API Response Format

```json
{
  "success": true,
  "data": {},
  "message": "Operation successful"
}
```

Error responses:
```json
{
  "success": false,
  "error": "Error message",
  "details": []
}
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm test -- --coverage
```

## 📊 Database Models

### User Model
- Base user information with role inheritance
- Supports Admin, Coach, and Client roles
- Password hashing and email verification

### Course Model
- Course details and scheduling
- Capacity management and coach assignment
- Rating and review system

### Booking Model
- Course booking with time slots
- Capacity validation and conflict checking
- Attendance tracking integration

## 🔧 Development

### Adding a New Module

1. Create module directory structure:
   ```
   src/modules/newModule/
   ├── models/
   ├── controllers/
   ├── services/
   ├── routes/
   └── validators/
   ```

2. Implement the module components
3. Register routes in `server.js`
4. Add tests in `src/tests/`

### Database Migrations

```bash
# Create migration
npm run db:migrate

# Seed database
npm run db:seed
```

## 🚀 Deployment

### Environment Variables
Make sure to set all required environment variables in production:

- `NODE_ENV=production`
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `JWT_SECRET` (strong secret key)
- `PORT` (default: 3001)

### Health Check
```bash
curl http://localhost:3001/health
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
