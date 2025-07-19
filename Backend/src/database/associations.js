const User = require('../modules/users/models/User');
const Client = require('../modules/clients/models/Client');
const Coach = require('../modules/coaches/models/Coach');
const Course = require('../modules/courses/models/Course');
const Category = require('../modules/courses/models/Category');
const Booking = require('../modules/bookings/models/Booking');
const Message = require('../modules/messages/models/Message');
const Conversation = require('../modules/messages/models/Conversation');
const Attendance = require('../modules/attendance/models/Attendance');
const GamificationBadge = require('../modules/gamification/models/GamificationBadge');
const CoachRequest = require('../modules/coaches/models/CoachRequest');
const WorkoutPlan = require('../modules/workoutPlans/models/WorkoutPlan');
const DietPlan = require('../modules/dietPlans/models/DietPlan');
const ProgressLog = require('../modules/progressLogs/models/ProgressLog');
const News = require('../modules/news/models/News');
const Event = require('../modules/events/models/Event');
const InvitationToken = require('../modules/auth/models/InvitationToken');

// Define associations
function defineAssociations() {
  // User inheritance relationships - User <|-- Client, User <|-- Coach
  User.hasOne(Client, {
    foreignKey: 'id',
    as: 'clientProfile'
  });
  
  Client.belongsTo(User, {
    foreignKey: 'id',
    as: 'user'
  });
  
  User.hasOne(Coach, {
    foreignKey: 'id',
    as: 'coachProfile'
  });
  
  Coach.belongsTo(User, {
    foreignKey: 'id',
    as: 'user'
  });

  // User - Course relationships (Admin creates, Coach teaches)
  User.hasMany(Course, {
    foreignKey: 'coach_id',
    as: 'taughtCourses'
  });
  
  Course.belongsTo(User, {
    foreignKey: 'coach_id',
    as: 'coach'
  });

  // Course - Category relationships
  Course.belongsTo(Category, {
    foreignKey: 'category_id',
    as: 'category'
  });
  
  Category.hasMany(Course, {
    foreignKey: 'category_id',
    as: 'courses'
  });

  // User - Booking relationships
  User.hasMany(Booking, {
    foreignKey: 'user_id',
    as: 'bookings'
  });
  
  Booking.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
  });

  // Course - Booking relationships
  Course.hasMany(Booking, {
    foreignKey: 'course_id',
    as: 'bookings'
  });
  
  Booking.belongsTo(Course, {
    foreignKey: 'course_id',
    as: 'course'
  });

  // Many-to-many: User - Course through Booking
  User.belongsToMany(Course, {
    through: Booking,
    foreignKey: 'user_id',
    otherKey: 'course_id',
    as: 'enrolledCourses'
  });
  
  Course.belongsToMany(User, {
    through: Booking,
    foreignKey: 'course_id',
    otherKey: 'user_id',
    as: 'enrolledUsers'
  });

  // Message relationships
  Message.belongsTo(User, {
    foreignKey: 'sender_id',
    as: 'sender'
  });
  
  Message.belongsTo(User, {
    foreignKey: 'receiver_id',
    as: 'receiver'
  });

  User.hasMany(Message, {
    foreignKey: 'sender_id',
    as: 'sentMessages'
  });
  
  User.hasMany(Message, {
    foreignKey: 'receiver_id',
    as: 'receivedMessages'
  });

  // Conversation relationships
  Conversation.belongsTo(User, {
    foreignKey: 'user1_id',
    as: 'user1'
  });
  
  Conversation.belongsTo(User, {
    foreignKey: 'user2_id',
    as: 'user2'
  });

  Conversation.belongsTo(Message, {
    foreignKey: 'last_message_id',
    as: 'lastMessage'
  });

  User.hasMany(Conversation, {
    foreignKey: 'user1_id',
    as: 'conversations1'
  });
  
  User.hasMany(Conversation, {
    foreignKey: 'user2_id',
    as: 'conversations2'
  });

  // Attendance relationships - Client --> Attendance : has >
  User.hasMany(Attendance, {
    foreignKey: 'user_id',
    as: 'attendances'
  });
  
  Attendance.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
  });

  // GamificationBadge relationships - Client --> GamificationBadge : earns >
  User.hasMany(GamificationBadge, {
    foreignKey: 'user_id',
    as: 'badges'
  });
  
  GamificationBadge.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
  });

  // CoachRequest relationships - Client --> CoachRequest : sends >, Coach --> CoachRequest : receives >
  CoachRequest.belongsTo(User, {
    foreignKey: 'client_id',
    as: 'client'
  });
  
  CoachRequest.belongsTo(User, {
    foreignKey: 'coach_id',
    as: 'coach'
  });
  
  User.hasMany(CoachRequest, {
    foreignKey: 'client_id',
    as: 'sentCoachRequests'
  });
  
  User.hasMany(CoachRequest, {
    foreignKey: 'coach_id',
    as: 'receivedCoachRequests'
  });

  // WorkoutPlan relationships - Client --> WorkoutPlan : receives >, Coach --> WorkoutPlan : assigns >
  WorkoutPlan.belongsTo(User, {
    foreignKey: 'coach_id',
    as: 'coach'
  });
  
  WorkoutPlan.belongsTo(User, {
    foreignKey: 'client_id',
    as: 'client'
  });
  
  User.hasMany(WorkoutPlan, {
    foreignKey: 'coach_id',
    as: 'assignedWorkoutPlans'
  });
  
  User.hasMany(WorkoutPlan, {
    foreignKey: 'client_id',
    as: 'receivedWorkoutPlans'
  });

  // DietPlan relationships - Client --> DietPlan : receives >, Coach --> DietPlan : assigns >
  DietPlan.belongsTo(User, {
    foreignKey: 'coach_id',
    as: 'coach'
  });
  
  DietPlan.belongsTo(User, {
    foreignKey: 'client_id',
    as: 'client'
  });
  
  User.hasMany(DietPlan, {
    foreignKey: 'coach_id',
    as: 'assignedDietPlans'
  });
  
  User.hasMany(DietPlan, {
    foreignKey: 'client_id',
    as: 'receivedDietPlans'
  });

  // ProgressLog relationships - Client --> ProgressLog : writes >, Coach --> ProgressLog : monitors >
  ProgressLog.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
  });
  
  User.hasMany(ProgressLog, {
    foreignKey: 'user_id',
    as: 'progressLogs'
  });

  // News relationships - Admin --> News : creates >
  News.belongsTo(User, {
    foreignKey: 'created_by',
    as: 'admin'
  });
  
  User.hasMany(News, {
    foreignKey: 'created_by',
    as: 'createdNews'
  });

  // Event relationships - Admin --> Event : creates >
  Event.belongsTo(User, {
    foreignKey: 'created_by',
    as: 'admin'
  });
  
  User.hasMany(Event, {
    foreignKey: 'created_by',
    as: 'createdEvents'
  });

  // InvitationToken relationships - Admin --> InvitationToken : creates >
  InvitationToken.belongsTo(User, {
    foreignKey: 'created_by',
    as: 'creator'
  });
  
  User.hasMany(InvitationToken, {
    foreignKey: 'created_by',
    as: 'createdInvitations'
  });
}

module.exports = {
  defineAssociations,
  models: {
    User,
    Client,
    Coach,
    Course,
    Category,
    Booking,
    Message,
    Conversation,
    Attendance,
    GamificationBadge,
    CoachRequest,
    WorkoutPlan,
    DietPlan,
    ProgressLog,
    News,
    Event,
    InvitationToken
  }
};
