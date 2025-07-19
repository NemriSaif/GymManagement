const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/database');
const crypto = require('crypto');

const InvitationToken = sequelize.define('InvitationToken', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  token: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  created_by: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    comment: 'Admin who created the invitation'
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: false
  },
  is_used: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  used_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  used_by: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    },
    comment: 'User who used the invitation'
  },
  role: {
    type: DataTypes.ENUM('client', 'coach', 'admin'),
    allowNull: false,
    defaultValue: 'client'
  },
  invitation_data: {
    type: DataTypes.JSONB,
    allowNull: true
  }
}, {
  tableName: 'invitation_tokens',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['token']
    },
    {
      fields: ['email']
    },
    {
      fields: ['expires_at']
    }
  ]
});

// Generate secure random token
InvitationToken.generateToken = function() {
  return crypto.randomBytes(32).toString('hex');
};

// Check if token is valid and unused
InvitationToken.prototype.isValid = function() {
  return !this.is_used && new Date() < this.expires_at;
};

// Mark token as used
InvitationToken.prototype.markAsUsed = async function(userId) {
  this.is_used = true;
  this.used_at = new Date();
  this.used_by = userId;
  await this.save();
};

module.exports = InvitationToken;
