const express = require('express');
const router = express.Router();
const InvitationController = require('../controllers/InvitationController');
const authMiddleware = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');
const { validateInviteClient, validateRegisterFromInvitation } = require('../validators/invitationValidator');

// Admin creates invitation for new client
router.post('/invite-client', 
  authMiddleware,
  adminOnly,
  validateInviteClient,
  InvitationController.createInvitation
);

// Get all active invitations (Admin only)
router.get('/invitations',
  authMiddleware,
  adminOnly,
  InvitationController.getActiveInvitations
);

// Validate invitation token (public - client checks before registration)
router.get('/validate-invitation/:token',
  InvitationController.validateInvitation
);

// Client registers from invitation (public)
router.post('/register/:token',
  validateRegisterFromInvitation,
  InvitationController.registerFromInvitation
);

// Coach registers from invitation (public)
router.post('/register-coach/:token',
  validateRegisterFromInvitation, // Can reuse the same validator for now
  InvitationController.registerCoachFromInvitation
);

module.exports = router;
