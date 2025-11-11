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
      where: { coach_id: coachId },
      include: [{ 
        association: 'client',
        attributes: ['id', 'name', 'email', 'avatar']
      }],
      order: [['created_at', 'DESC']]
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

  // Client views all their requests
  async getClientRequests(clientId) {
    return CoachRequest.findAll({
      where: { client_id: clientId },
      include: [{ association: 'coach' }],
      order: [['created_at', 'DESC']]
    });
  },

  // Client checks the status of their request to a specific coach
  async checkRequestStatus(clientId, coachId) {
    const request = await CoachRequest.findOne({
      where: { client_id: clientId, coach_id: coachId }
    });
    return request ? request.status : null;
  },

  // Admin views all coach requests for monitoring
  async adminListAll({ page, limit, search, status }) {
    const offset = (page - 1) * limit;
    let whereClause = {};
    
    if (status && status !== '') {
      whereClause.status = status;
    }

    // Build include array with potential search conditions
    const include = [
      { 
        association: 'client',
        attributes: ['id', 'name', 'email']
      },
      { 
        association: 'coach',
        attributes: ['id', 'name', 'email']
      }
    ];

    // If search is provided, we need to handle it differently since we're searching across associations
    let requests;
    if (search && search.trim() !== '') {
      const searchTerm = `%${search.toLowerCase()}%`;
      requests = await CoachRequest.findAndCountAll({
        where: {
          ...whereClause,
          [Op.or]: [
            { '$client.name$': { [Op.like]: searchTerm } },
            { '$client.email$': { [Op.like]: searchTerm } },
            { '$coach.name$': { [Op.like]: searchTerm } },
            { '$coach.email$': { [Op.like]: searchTerm } }
          ]
        },
        include,
        limit,
        offset,
        order: [['created_at', 'DESC']],
        distinct: true
      });
    } else {
      requests = await CoachRequest.findAndCountAll({
        where: whereClause,
        include,
        limit,
        offset,
        order: [['created_at', 'DESC']],
        distinct: true
      });
    }

    return {
      data: requests.rows,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(requests.count / limit),
        totalItems: requests.count,
        itemsPerPage: limit
      }
    };
  }
}; 