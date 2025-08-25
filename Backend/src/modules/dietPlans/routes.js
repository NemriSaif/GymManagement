const express = require('express');
const router = express.Router();
const DietPlanController = require('./DietPlanController');
const authMiddleware = require('../auth/middleware/authMiddleware');
const { coachOnly, clientOnly, adminOnly } = require('../auth/middleware/roleMiddleware');

// Admin routes for managing diet plans
router.get('/admin', authMiddleware, adminOnly, DietPlanController.adminListAll);
router.post('/admin', authMiddleware, adminOnly, DietPlanController.adminCreate);
router.put('/admin/:planId', authMiddleware, adminOnly, DietPlanController.adminUpdate);
router.delete('/admin/:planId', authMiddleware, adminOnly, DietPlanController.adminDelete);

// Coach assigns a diet plan to a client
router.post('/assign/:clientId', authMiddleware, coachOnly, DietPlanController.assignPlan);
// Coach updates a diet plan
router.put('/:planId', authMiddleware, coachOnly, DietPlanController.updatePlan);
// Coach deletes a diet plan
router.delete('/:planId', authMiddleware, coachOnly, DietPlanController.deletePlan);
// Client lists assigned diet plans
router.get('/assigned', authMiddleware, clientOnly, DietPlanController.listAssigned);

module.exports = router; 