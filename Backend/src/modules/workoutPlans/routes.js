const express = require('express');
const router = express.Router();
const WorkoutPlanController = require('./WorkoutPlanController');
const authMiddleware = require('../auth/middleware/authMiddleware');
const { coachOnly, clientOnly } = require('../auth/middleware/roleMiddleware');

// Coach assigns a workout plan to a client
router.post('/assign/:clientId', authMiddleware, coachOnly, WorkoutPlanController.assignPlan);
// Coach updates a workout plan
router.put('/:planId', authMiddleware, coachOnly, WorkoutPlanController.updatePlan);
// Coach deletes a workout plan
router.delete('/:planId', authMiddleware, coachOnly, WorkoutPlanController.deletePlan);
// Client lists assigned workout plans
router.get('/assigned', authMiddleware, clientOnly, WorkoutPlanController.listAssigned);

module.exports = router; 