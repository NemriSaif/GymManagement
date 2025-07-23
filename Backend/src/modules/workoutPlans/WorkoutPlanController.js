const WorkoutPlan = require('./models/WorkoutPlan');
const CoachRequest = require('../coaches/models/CoachRequest.js');

module.exports = {
  // Coach assigns a workout plan to a client
  async assignPlan(req, res) {
    try {
      const coachId = req.user.id;
      const { clientId } = req.params;
      const { title, description } = req.body;
      // Check for accepted coach request
      const request = await CoachRequest.findOne({ where: { client_id: clientId, coach_id: coachId, status: 'accepted' } });
      if (!request) {
        return res.status(403).json({ success: false, message: 'You are not authorized to assign a plan to this client.' });
      }
      const plan = await WorkoutPlan.create({ coach_id: coachId, client_id: clientId, title, description });
      res.status(201).json({ success: true, data: plan });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },
  // Coach updates a workout plan
  async updatePlan(req, res) {
    try {
      const coachId = req.user.id;
      const { planId } = req.params;
      const { title, description } = req.body;
      const plan = await WorkoutPlan.findOne({ where: { id: planId, coach_id: coachId } });
      if (!plan) {
        return res.status(404).json({ success: false, message: 'Plan not found or not owned by you.' });
      }
      plan.title = title ?? plan.title;
      plan.description = description ?? plan.description;
      await plan.save();
      res.json({ success: true, data: plan });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },
  // Coach deletes a workout plan
  async deletePlan(req, res) {
    try {
      const coachId = req.user.id;
      const { planId } = req.params;
      const plan = await WorkoutPlan.findOne({ where: { id: planId, coach_id: coachId } });
      if (!plan) {
        return res.status(404).json({ success: false, message: 'Plan not found or not owned by you.' });
      }
      await plan.destroy();
      res.json({ success: true, message: 'Plan deleted.' });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },
  // Client lists assigned workout plans
  async listAssigned(req, res) {
    try {
      const clientId = req.user.id;
      const plans = await WorkoutPlan.findAll({ where: { client_id: clientId } });
      res.json({ success: true, data: plans });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}; 