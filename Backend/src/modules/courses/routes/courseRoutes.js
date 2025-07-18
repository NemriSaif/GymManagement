const express = require('express');
const router = express.Router();

// Placeholder for course routes
router.get('/health', (req, res) => {
  res.json({ 
    module: 'courses',
    status: 'OK',
    message: 'Courses module is ready for implementation'
  });
});

module.exports = router;
