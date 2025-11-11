const DietPlan = require('./models/DietPlan');
const User = require('../users/models/User');
const CoachRequest = require('../coaches/models/CoachRequest');
const { Op } = require('sequelize');

module.exports = {
  // Admin functions for viewing and managing existing diet plans
  async adminListAll(req, res) {
    try {
      const { page = 1, limit = 10, search } = req.query;
      const offset = (page - 1) * limit;
      
      let whereClause = {};
      if (search) {
        whereClause = {
          [Op.or]: [
            { meals: { [Op.like]: `%${search}%` } },
            { notes: { [Op.like]: `%${search}%` } }
          ]
        };
      }

      const plans = await DietPlan.findAndCountAll({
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
      console.error('Admin list diet plans error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // Admin can create diet plans for testing
  async adminCreate(req, res) {
    try {
      const { 
        meals, 
        notes, 
        coach_id, 
        client_id, 
        total_calories,
        total_protein,
        total_carbs,
        total_fat,
        goal = 'maintenance'
      } = req.body;
      
      if (!coach_id || !client_id) {
        return res.status(400).json({ 
          success: false, 
          message: 'coach_id and client_id are required' 
        });
      }

      const plan = await DietPlan.create({
        meals,
        notes,
        coach_id,
        client_id,
        total_calories,
        total_protein,
        total_carbs,
        total_fat,
        goal
      });

      res.status(201).json({ success: true, data: plan });
    } catch (error) {
      console.error('Admin create diet plan error:', error);
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async adminUpdate(req, res) {
    try {
      const { planId } = req.params;
      const { meals, notes, total_calories, total_protein, total_carbs, total_fat, goal } = req.body;
      
      const plan = await DietPlan.findByPk(planId, {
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
        return res.status(404).json({ success: false, message: 'Diet plan not found.' });
      }

      await plan.update({
        meals: meals ?? plan.meals,
        notes: notes ?? plan.notes,
        total_calories: total_calories ?? plan.total_calories,
        total_protein: total_protein ?? plan.total_protein,
        total_carbs: total_carbs ?? plan.total_carbs,
        total_fat: total_fat ?? plan.total_fat,
        goal: goal ?? plan.goal
      });

      res.json({ success: true, data: plan });
    } catch (error) {
      console.error('Admin update diet plan error:', error);
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async adminDelete(req, res) {
    try {
      const { planId } = req.params;
      const plan = await DietPlan.findByPk(planId);
      
      if (!plan) {
        return res.status(404).json({ success: false, message: 'Diet plan not found.' });
      }

      await plan.destroy();
      res.json({ success: true, message: 'Diet plan deleted successfully.' });
    } catch (error) {
      console.error('Admin delete diet plan error:', error);
      res.status(400).json({ success: false, message: error.message });
    }
  },

  // Coach assigns a diet plan to a client
  async assignPlan(req, res) {
    try {
      const coachId = req.user.id;
      const { clientId } = req.params;
      const { meals, notes } = req.body;
      // Check for accepted coach request
      const request = await CoachRequest.findOne({ where: { client_id: clientId, coach_id: coachId, status: 'accepted' } });
      if (!request) {
        return res.status(403).json({ success: false, message: 'You are not authorized to assign a plan to this client.' });
      }
      const plan = await DietPlan.create({ coach_id: coachId, client_id: clientId, meals, notes });
      res.status(201).json({ success: true, data: plan });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },
  // Coach updates a diet plan
  async updatePlan(req, res) {
    try {
      const coachId = req.user.id;
      const { planId } = req.params;
      const { meals, notes } = req.body;
      const plan = await DietPlan.findOne({ where: { id: planId, coach_id: coachId } });
      if (!plan) {
        return res.status(404).json({ success: false, message: 'Plan not found or not owned by you.' });
      }
      plan.meals = meals ?? plan.meals;
      plan.notes = notes ?? plan.notes;
      await plan.save();
      res.json({ success: true, data: plan });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },
  // Coach deletes a diet plan
  async deletePlan(req, res) {
    try {
      const coachId = req.user.id;
      const { planId } = req.params;
      const plan = await DietPlan.findOne({ where: { id: planId, coach_id: coachId } });
      if (!plan) {
        return res.status(404).json({ success: false, message: 'Plan not found or not owned by you.' });
      }
      await plan.destroy();
      res.json({ success: true, message: 'Plan deleted.' });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },
  // Coach lists their own diet plans
  async listMyPlans(req, res) {
    try {
      const coachId = req.user.id;
      const plans = await DietPlan.findAll({ 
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

  // Coach creates a diet plan
  async createPlan(req, res) {
    try {
      const coachId = req.user.id;
      const { 
        client_id, 
        meals, 
        notes,
        total_calories,
        total_protein,
        total_carbs,
        total_fat
      } = req.body;
      
      if (!meals || !client_id) {
        return res.status(400).json({ 
          success: false, 
          message: 'Meals and client_id are required' 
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

      const plan = await DietPlan.create({
        coach_id: coachId,
        client_id,
        meals: typeof meals === 'string' ? meals : JSON.stringify(meals),
        notes,
        total_calories,
        total_protein,
        total_carbs,
        total_fat
      });

      // Fetch the created plan with relations
      const createdPlan = await DietPlan.findByPk(plan.id, {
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
      console.error('Create diet plan error:', error);
      res.status(400).json({ success: false, message: error.message });
    }
  },

  // Client lists assigned diet plans
  async listAssigned(req, res) {
    try {
      const clientId = req.user.id;
      const plans = await DietPlan.findAll({ 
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

  // Get single diet plan details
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

      const plan = await DietPlan.findOne({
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
        return res.status(404).json({ success: false, message: 'Diet plan not found' });
      }

      res.json({ success: true, data: plan });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}; 