const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/database');

const Conversation = sequelize.define('Conversation', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  conversation_id: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Generated from sorted user IDs: userId1_userId2'
  },
  user1_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  user2_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  last_message_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'messages',
      key: 'id'
    }
  },
  last_message_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  unread_count_user1: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  unread_count_user2: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'conversations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['conversation_id']
    },
    {
      fields: ['user1_id', 'user2_id']
    },
    {
      fields: ['last_message_at']
    }
  ]
});

// Static method to create or find conversation
Conversation.findOrCreateConversation = async function(userId1, userId2) {
  const ids = [userId1, userId2].sort();
  const conversationId = `${ids[0]}_${ids[1]}`;
  
  let conversation = await this.findOne({
    where: { conversation_id: conversationId }
  });
  
  if (!conversation) {
    conversation = await this.create({
      conversation_id: conversationId,
      user1_id: ids[0],
      user2_id: ids[1]
    });
  }
  
  return conversation;
};

module.exports = Conversation;
