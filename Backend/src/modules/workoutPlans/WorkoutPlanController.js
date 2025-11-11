const WorkoutPlan = require('./models/WorkoutPlan');
const User = require('../users/models/User');
const CoachRequest = require('../coaches/models/CoachRequest');
const { Op } = require('sequelize');

module.exports = {
  // Admin functions for viewing and managing existing workout plans
  async adminListAll(req, res) {
    try {
      const { page = 1, limit = 10, search } = req.query;
      const offset = (page - 1) * limit;
      
      let whereClause = {};
      if (search) {
        whereClause = {
          [Op.or]: [
            { title: { [Op.like]: `%${search}%` } },
            { description: { [Op.like]: `%${search}%` } }
          ]
        };
      }

      const plans = await WorkoutPlan.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: User,
            as: 'coach',
            attributes: ['id', 'name', 'email']
          },
          {
            model: User,
            as: 'client',
            attributes: ['id', 'name', 'email']
          }
        ],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: plans.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(plans.count / limit),
          totalItems: plans.count,
          itemsPerPage: parseInt(limit)
        }
      });
    } catch (error) {
      console.error('Admin list workout plans error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // Admin can create workout plans for testing
  async adminCreate(req, res) {
    try {
      const { 
        title, 
        description, 
        coach_id, 
        client_id, 
        exercises = [], 
        duration_weeks,
        level = 'beginner',
        category = 'strength'
      } = req.body;
      
      if (!coach_id || !client_id) {
        return res.status(400).json({ 
          success: false, 
          message: 'coach_id and client_id are required' 
        });
      }

      const plan = await WorkoutPlan.create({
        title,
        description,
        coach_id,
        client_id,
        exercises,
        duration_weeks,
        level,
        category
      });

      res.status(201).json({ success: true, data: plan });
    } catch (error) {
      console.error('Admin create workout plan error:', error);
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async adminUpdate(req, res) {
    try {
      const { planId } = req.params;
      const { 
        title, 
        description, 
        exercises,
        duration_weeks,
        level,
        category
      } = req.body;
      
      const plan = await WorkoutPlan.findByPk(planId, {
        include: [
          {
            model: User,
            as: 'coach',
            attributes: ['id', 'name', 'email']
          },
          {
            model: User,
            as: 'client',
            attributes: ['id', 'name', 'email']
          }
        ]
      });
      
      if (!plan) {
        return res.status(404).json({ success: false, message: 'Workout plan not found.' });
      }

      // Update the plan
      await plan.update({
        title: title || plan.title,
        description: description || plan.description,
        exercises: exercises !== undefined ? exercises : plan.exercises,
        duration_weeks: duration_weeks || plan.duration_weeks,
        level: level || plan.level,
        category: category || plan.category
      });

      res.json({ success: true, data: plan });
    } catch (error) {
      console.error('Admin update workout plan error:', error);
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async adminDelete(req, res) {
    try {
      const { planId } = req.params;
      const plan = await WorkoutPlan.findByPk(planId);
      
      if (!plan) {
        return res.status(404).json({ success: false, message: 'Workout plan not found.' });
      }

      await plan.destroy();
      res.json({ success: true, message: 'Workout plan deleted successfully.' });
    } catch (error) {
      console.error('Admin delete workout plan error:', error);
      res.status(400).json({ success: false, message: error.message });
    }
  },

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
  // Coach lists their own workout plans
  async listMyPlans(req, res) {
    try {
      const coachId = req.user.id;
      const plans = await WorkoutPlan.findAll({ 
        where: { coach_id: coachId },
        include: [
          {
            model: User,
            as: 'client',
            attributes: ['id', 'name', 'email']
          }
        ],
        order: [['created_at', 'DESC']]
      });
      res.json({ success: true, data: plans });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  // Coach creates a workout plan
  async createPlan(req, res) {
    try {
      const coachId = req.user.id;
      const { 
        title, 
        description, 
        client_id, 
        exercises = [], 
        duration_weeks,
        days_per_week,
        level = 'beginner',
        category = 'strength'
      } = req.body;
      
      if (!title || !description || !client_id) {
        return res.status(400).json({ 
          success: false, 
          message: 'Title, description, and client_id are required' 
        });
      }

      // Check for accepted coach request
      const request = await CoachRequest.findOne({ 
        where: { 
          client_id: client_id, 
          coach_id: coachId, 
          status: 'accepted' 
        } 
      });
      
      if (!request) {
        return res.status(403).json({ 
          success: false, 
          message: 'You are not authorized to create a plan for this client.' 
        });
      }

      const plan = await WorkoutPlan.create({
        title,
        description,
        coach_id: coachId,
        client_id,
        exercises: JSON.stringify(exercises),
        duration_weeks,
        days_per_week,
        level,
        category
      });

      // Fetch the created plan with relations
      const createdPlan = await WorkoutPlan.findByPk(plan.id, {
        include: [
          {
            model: User,
            as: 'client',
            attributes: ['id', 'name', 'email']
          },
          {
            model: User,
            as: 'coach',
            attributes: ['id', 'name', 'email']
          }
        ]
      });

      res.status(201).json({ success: true, data: createdPlan });
    } catch (error) {
      console.error('Create workout plan error:', error);
      res.status(400).json({ success: false, message: error.message });
    }
  },

  // Client lists assigned workout plans
  async listAssigned(req, res) {
    try {
      const clientId = req.user.id;
      const plans = await WorkoutPlan.findAll({ 
        where: { client_id: clientId },
        include: [
          {
            model: User,
            as: 'coach',
            attributes: ['id', 'name', 'email']
          }
        ],
        order: [['created_at', 'DESC']]
      });
      res.json({ success: true, data: plans });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  // Get single workout plan details
  async getPlanDetails(req, res) {
    try {
      const { planId } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      let whereClause = { id: planId };
      
      // If user is a client, only allow viewing their own assigned plans
      if (userRole === 'client') {
        whereClause.client_id = userId;
      }

      const plan = await WorkoutPlan.findOne({
        where: whereClause,
        include: [
          {
            model: User,
            as: 'coach',
            attributes: ['id', 'name', 'email']
          },
          {
            model: User,
            as: 'client',
            attributes: ['id', 'name', 'email']
          }
        ]
      });

      if (!plan) {
        return res.status(404).json({ success: false, message: 'Workout plan not found' });
      }

      res.json({ success: true, data: plan });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}; 