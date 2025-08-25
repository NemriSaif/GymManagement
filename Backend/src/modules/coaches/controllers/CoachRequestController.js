const CoachRequestService = require('../services/CoachRequestService');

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

  // Coach views all pending requests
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
  }
}; 