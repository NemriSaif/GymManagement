const express = require('express');
const router = express.Router();
const ClientInvitationController = require('../controllers/ClientInvitationController');
const authMiddleware = require('../../auth/middleware/authMiddleware');
const { adminOnly } = require('../../auth/middleware/roleMiddleware');
const { validateInviteClient, validateRegisterFromInvitation } = require('../validators/clientValidator');

// Admin creates invitation for new client
router.post('/invite', 
  authMiddleware,
  adminOnly,
  validateInviteClient,
  ClientInvitationController.createInvitation
);

// Get all active client invitations (Admin only)
router.get('/invitations',
  authMiddleware,
  adminOnly,
  ClientInvitationController.getActiveInvitations
);

// Validate invitation token (public - client checks before registration)
router.get('/validate-invitation/:token',
  ClientInvitationController.validateInvitation
);

// Client registers from invitation (public)
router.post('/register/:token',
  validateRegisterFromInvitation,
  ClientInvitationController.registerFromInvitation
);

module.exports = router;
