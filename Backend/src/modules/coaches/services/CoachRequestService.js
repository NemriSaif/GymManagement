const CoachRequest = require('../models/CoachRequest');
const { Op } = require('sequelize');

module.exports = {
  // Client sends a hiring request to a coach
  async sendRequest(clientId, coachId) {
    if (clientId === coachId) throw new Error('Cannot send request to yourself');
    const [request, created] = await CoachRequest.findOrCreate({
      where: { client_id: clientId, coach_id: coachId },
      defaults: { status: 'pending' }
    });
    if (!created && request.status === 'pending') throw new Error('Request already pending');
    if (!created && request.status === 'accepted') throw new Error('You are already connected');
    if (!created && request.status === 'rejected') {
      request.status = 'pending';
      await request.save();
    }
    return request;
  },

  // Coach views all pending requests
  async getPendingRequests(coachId) {
    return CoachRequest.findAll({
      where: { coach_id: coachId, status: 'pending' },
      include: [{ association: 'client' }]
    });
  },

  // Coach responds to a request
  async respondToRequest(coachId, requestId, action) {
    if (!['accepted', 'rejected'].includes(action)) throw new Error('Invalid action');
    const request = await CoachRequest.findOne({ where: { id: requestId, coach_id: coachId } });
    if (!request) throw new Error('Request not found');
    if (request.status !== 'pending') throw new Error('Request already handled');
    request.status = action;
    await request.save();
    return request;
  },

  // Client checks the status of their request to a specific coach
  async checkRequestStatus(clientId, coachId) {
    const request = await CoachRequest.findOne({ where: { client_id: clientId, coach_id: coachId } });
    return request ? request.status : 'none';
  }
}; 