const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/database');

const Message = sequelize.define('Message', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  sender_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  receiver_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 2000]
    }
  },
  message_type: {
    type: DataTypes.ENUM('text', 'image', 'file', 'system'),
    allowNull: false,
    defaultValue: 'text'
  },
  is_read: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  read_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  file_url: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      // Accept absolute URLs (including localhost) or server-served paths starting with /uploads/
      isValidUrlOrPath(value) {
        if (value == null) return; // allow null
        if (typeof value !== 'string' || value.trim() === '') return; // let notEmpty/content rules handle others
        const v = value.trim();
        const isAbsoluteHttp = /^https?:\/\//i.test(v);
        const isUploadsPath = v.startsWith('/uploads/');
        if (!isAbsoluteHttp && !isUploadsPath) {
          throw new Error('file_url must be an absolute URL or start with /uploads/');
        }
      }
    }
  },
  file_name: {
    type: DataTypes.STRING,
    allowNull: true
  },
  file_size: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  is_deleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  deleted_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  conversation_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'conversations',
      key: 'id'
    }
  }
}, {
  tableName: 'messages',
  timestamps: true,
  createdAt: 'sent_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['sender_id', 'receiver_id']
    },
    {
      fields: ['conversation_id']
    },
    {
      fields: ['sent_at']
    }
  ]
});

// Instance method to mark message as read
Message.prototype.markAsRead = async function() {
  this.is_read = true;
  this.read_at = new Date();
  await this.save();
};

// Static method to generate conversation ID
Message.generateConversationId = (userId1, userId2) => {
  const ids = [userId1, userId2].sort();
  return `${ids[0]}_${ids[1]}`;
};

module.exports = Message;
