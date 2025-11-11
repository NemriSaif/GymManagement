const CoachRequestService = require('../services/CoachRequestService');
const UserService = require('../../users/services/UserService');

module.exports = {
  // Client sends a hiring request to a coach
  async sendRequest(req, res) {
    try {
      const { coachId } = req.params;
      const clientId = req.user.id;
      const result = await CoachRequestService.sendRequest(clientId, coachId);
      res.status(201).json({ success: true, message: 'Request sent', data: result });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  // Coach views all requests (pending, accepted, rejected)
  async getPendingRequests(req, res) {
    try {
      const coachId = req.user.id;
      const requests = await CoachRequestService.getPendingRequests(coachId);
      res.json({ success: true, data: requests });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  // Coach responds to a request (accept/reject)
  async respondToRequest(req, res) {
    try {
      const coachId = req.user.id;
      const { requestId } = req.params;
      const { action } = req.body; // 'accepted' or 'rejected'
      const result = await CoachRequestService.respondToRequest(coachId, requestId, action);
      res.json({ success: true, message: `Request ${action}` });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  // Client checks the status of their request to a specific coach
  async checkRequestStatus(req, res) {
    try {
      const clientId = req.user.id;
      const { coachId } = req.params;
      const status = await CoachRequestService.checkRequestStatus(clientId, coachId);
      res.json({ success: true, data: { status } });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  // Client views all their requests
  async getClientRequests(req, res) {
    try {
      const clientId = req.user.id;
      const requests = await CoachRequestService.getClientRequests(clientId);
      res.json({ success: true, data: requests });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  // Admin views all coach requests for monitoring
  async adminListAll(req, res) {
    try {
      const { page = 1, limit = 10, search, status } = req.query;
      const result = await CoachRequestService.adminListAll({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        status
      });
      res.json({ success: true, ...result });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // List all coaches for clients to browse
  async listCoaches(req, res) {
    try {
      const clientId = req.user.id;
      
      // Get all coaches
      const allCoaches = await UserService.getUsersByRole('coach');
      
      // Get all client's coach requests (pending, accepted, rejected)
      const allRequests = await CoachRequestService.getClientRequests(clientId);
      const requestedCoachIds = allRequests.map(request => request.coach_id);
      
      // Filter out coaches with any existing request
      const availableCoaches = allCoaches.filter(
        coach => !requestedCoachIds.includes(coach.id)
      );
      
      res.json({ success: true, data: availableCoaches });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};