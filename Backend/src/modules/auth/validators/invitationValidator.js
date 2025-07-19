const Joi = require('joi');

// Validation schema for inviting a client
const inviteClientSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    })
});

// Validation schema for client registration from invitation
const registerFromInvitationSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.min': 'Name must be at least 2 characters long',
      'string.max': 'Name cannot exceed 100 characters',
      'any.required': 'Name is required'
    }),
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
  password: Joi.string()
    .min(6)
    .max(255)
    .required()
    .messages({
      'string.min': 'Password must be at least 6 characters long',
      'string.max': 'Password cannot exceed 255 characters',
      'any.required': 'Password is required'
    }),
  phone_number: Joi.string()
    .min(8)
    .max(20)
    .optional()
    .allow(null, '')
    .messages({
      'string.min': 'Phone number must be at least 8 characters long',
      'string.max': 'Phone number cannot exceed 20 characters'
    }),
  gender: Joi.string()
    .valid('male', 'female', 'other')
    .optional()
    .allow(null)
    .messages({
      'any.only': 'Gender must be one of: male, female, other'
    }),
  birth_date: Joi.date()
    .optional()
    .allow(null)
    .messages({
      'date.base': 'Birth date must be a valid date'
    }),
  cin_number: Joi.string()
    .min(3)
    .max(50)
    .optional()
    .allow(null, '')
    .messages({
      'string.min': 'CIN number must be at least 3 characters long',
      'string.max': 'CIN number cannot exceed 50 characters'
    })
});

// Validation middleware for inviting a client
const validateInviteClient = (req, res, next) => {
  const { error } = inviteClientSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }))
    });
  }
  
  next();
};

// Validation middleware for registration from invitation
const validateRegisterFromInvitation = (req, res, next) => {
  const { error } = registerFromInvitationSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }))
    });
  }
  
  next();
};

module.exports = {
  inviteClientSchema,
  registerFromInvitationSchema,
  validateInviteClient,
  validateRegisterFromInvitation
};
