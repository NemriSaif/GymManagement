const { sequelize } = require('../config/database');
const { DataTypes } = require('sequelize');

let User = require('../modules/users/models/User');
let Client = require('../modules/clients/models/Client');
let Coach = require('../modules/coaches/models/Coach');
let Course = require('../modules/courses/models/Course');
let CourseTemplate = require('../modules/courses/models/CourseTemplate');
let CourseInstance = require('../modules/courses/models/CourseInstance');
let Booking = require('../modules/bookings/models/Booking');
let Message = require('../modules/messages/models/Message');
let Conversation = require('../modules/messages/models/Conversation');
let Attendance = require('../modules/attendance/models/Attendance');
let GamificationBadge = require('../modules/gamification/models/GamificationBadge');
let CoachRequest = require('../modules/coaches/models/CoachRequest');
let WorkoutPlan = require('../modules/workoutPlans/models/WorkoutPlan');
let DietPlan = require('../modules/dietPlans/models/DietPlan');
let ProgressLog = require('../modules/progressLogs/models/ProgressLog');
let News = require('../modules/news/models/News');
let Event = require('../modules/events/models/Event');
let InvitationToken = require('../modules/auth/models/InvitationToken');

// Models are required directly above and expected to be Sequelize model instances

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

  // User - CourseTemplate relationships (Coach teaches)
  User.hasMany(CourseTemplate, {
    foreignKey: 'coach_id',
    as: 'courseTemplates'
  });
  
  CourseTemplate.belongsTo(User, {
    foreignKey: 'coach_id',
    as: 'coach'
  });

  // CourseTemplate - CourseInstance relationships
  CourseTemplate.hasMany(CourseInstance, {
    foreignKey: 'template_id',
    as: 'instances'
  });
  
  CourseInstance.belongsTo(CourseTemplate, {
    foreignKey: 'template_id',
    as: 'template'
  });

  // User - Booking relationships
  User.hasMany(Booking, {
    foreignKey: 'user_id',
    as: 'bookings'
  });
  
  Booking.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'bookingUser'
  });

  // Course - Booking relationships
  Course.hasMany(Booking, {
    foreignKey: 'course_id',
    as: 'courseBookings'
  });
  
  Booking.belongsTo(Course, {
    foreignKey: 'course_id',
    as: 'bookingCourse'
  });

  // CourseInstance - Booking relationships
  CourseInstance.hasMany(Booking, {
    foreignKey: 'course_instance_id',
    as: 'instanceBookings'
  });
  
  Booking.belongsTo(CourseInstance, {
    foreignKey: 'course_instance_id',
    as: 'bookingInstance'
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

  Message.belongsTo(Conversation, {
    foreignKey: 'conversation_id',
    as: 'conversation'
  });

  User.hasMany(Message, {
    foreignKey: 'sender_id',
    as: 'sentMessages'
  });
  
  User.hasMany(Message, {
    foreignKey: 'receiver_id',
    as: 'receivedMessages'
  });

  Conversation.hasMany(Message, {
    foreignKey: 'conversation_id',
    as: 'messages'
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
    as: 'attendanceUser'
  });

  // GamificationBadge relationships - Client --> GamificationBadge : earns >
  User.hasMany(GamificationBadge, {
    foreignKey: 'user_id',
    as: 'badges'
  });
  
  GamificationBadge.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'badgeUser'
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
