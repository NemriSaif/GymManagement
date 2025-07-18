const User = require('../modules/users/models/User');
const Course = require('../modules/courses/models/Course');
const Category = require('../modules/courses/models/Category');
const Booking = require('../modules/bookings/models/Booking');
const Message = require('../modules/messages/models/Message');
const Conversation = require('../modules/messages/models/Conversation');

// Define associations
function defineAssociations() {
  // User - Course relationships
  User.hasMany(Course, {
    foreignKey: 'coach_id',
    as: 'courses'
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
}

module.exports = {
  defineAssociations,
  models: {
    User,
    Course,
    Category,
    Booking,
    Message,
    Conversation
  }
};
