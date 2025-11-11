const express = require('express');
const router = express.Router();
const CoachInvitationService = require('../services/CoachInvitationService');
const authMiddleware = require('../../auth/middleware/authMiddleware');
const { adminOnly } = require('../../auth/middleware/roleMiddleware');
const CoachRequestController = require('../controllers/CoachRequestController');
const { coachOnly, clientOnly } = require('../../auth/middleware/roleMiddleware');
const User = require('../../users/models/User'); // Correct import path

/**
 * @route   POST /api/coaches/invite
 * @desc    Create a new coach invitation (Admin only)
 * @access  Private (Admin)
 */
router.post('/invite', 
  authMiddleware, 
  adminOnly, 
  async (req, res) => {
    try {
      const { email, firstName, lastName } = req.body;
      
      // Validation
      if (!email || !firstName || !lastName) {
        return res.status(400).json({
          success: false,
          message: 'Email, first name, and last name are required'
        });
      }

      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid email format'
        });
      }

      // Create coach invitation with required data for email template
      const result = await CoachInvitationService.createCoachInvitation({
        email,
        firstName,
        lastName
      }, req.user.id);

      res.status(201).json({
        success: true,
        message: `Coach invitation sent successfully to ${email}`,
        data: result.invitation
      });

    } catch (error) {
      console.error('Error creating coach invitation:', error);
      
      if (error.message.includes('already exists')) {
        return res.status(409).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to create coach invitation',
        error: error.message
      });
    }
  }
);

/**
 * @route   GET /api/coaches/validate-invitation/:token
 * @desc    Validate coach invitation token
 * @access  Public
 */
router.get('/validate-invitation/:token', async (req, res) => {
  try {
    const { token } = req.params;
    
    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Invitation token is required'
      });
    }

    const invitation = await CoachInvitationService.validateCoachInvitation(token);
    
    res.json({
      success: true,
      message: 'Invitation token is valid',
      data: {
        email: invitation.email,
        role: invitation.role,
        invitation_data: invitation.invitation_data,
        expires_at: invitation.expires_at
      }
    });

  } catch (error) {
    console.error('Error validating coach invitation:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * @route   GET /api/coaches/pending-invitations
 * @desc    Get all pending coach invitations (Admin only)
 * @access  Private (Admin)
 */
router.get('/pending-invitations',
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const InvitationToken = require('../../auth/models/InvitationToken');
      
      const pendingInvitations = await InvitationToken.findAll({
        where: {
          role: 'coach',
          is_used: false
        },
        order: [['created_at', 'DESC']],
        attributes: ['id', 'email', 'invitation_data', 'created_at', 'expires_at']
      });

      // Check if invitations are expired
      const now = new Date();
      const invitationsWithStatus = pendingInvitations.map(invitation => ({
        ...invitation.toJSON(),
        is_expired: invitation.expires_at < now
      }));

      res.json({
        success: true,
        message: `Found ${pendingInvitations.length} pending coach invitations`,
        data: {
          invitations: invitationsWithStatus,
          total: pendingInvitations.length
        }
      });

    } catch (error) {
      console.error('Error fetching pending coach invitations:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch pending coach invitations',
        error: error.message
      });
    }
  }
);

/**
 * @route   DELETE /api/coaches/invitations/:id
 * @desc    Cancel/delete a coach invitation (Admin only)
 * @access  Private (Admin)
 */
router.delete('/invitations/:id',
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const { id } = req.params;
      const InvitationToken = require('../../auth/models/InvitationToken');
      
      const invitation = await InvitationToken.findOne({
        where: {
          id,
          role: 'coach',
          is_used: false
        }
      });

      if (!invitation) {
        return res.status(404).json({
          success: false,
          message: 'Coach invitation not found or already used'
        });
      }

      await invitation.destroy();

      res.json({
        success: true,
        message: 'Coach invitation cancelled successfully'
      });

    } catch (error) {
      console.error('Error cancelling coach invitation:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to cancel coach invitation',
        error: error.message
      });
    }
  }
);

// Client sends a hiring request to a coach
router.post('/hire/:coachId', authMiddleware, clientOnly, CoachRequestController.sendRequest);

// List all coaches for clients to browse
router.get('/all', authMiddleware, clientOnly, CoachRequestController.listCoaches);

// Coach views all pending requests
router.get('/requests', authMiddleware, coachOnly, CoachRequestController.getPendingRequests);

// Coach responds to a request (accept/reject)
router.post('/requests/:requestId/respond', authMiddleware, coachOnly, CoachRequestController.respondToRequest);

// Client checks the status of their request to a specific coach
router.get('/requests/status/:coachId', authMiddleware, clientOnly, CoachRequestController.checkRequestStatus);

// Client views all their requests
router.get('/requests/my', authMiddleware, clientOnly, CoachRequestController.getClientRequests);

// Admin views all coach requests (for monitoring)
router.get('/requests/admin/all', authMiddleware, adminOnly, CoachRequestController.adminListAll);

module.exports = router;
