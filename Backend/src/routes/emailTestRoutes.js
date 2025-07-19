const express = require('express');
const router = express.Router();
const EmailService = require('../services/EmailService');
const authMiddleware = require('../modules/auth/middleware/authMiddleware');
const { adminOnly } = require('../modules/auth/middleware/roleMiddleware');

// Test email connection (Admin only)
router.get('/test-connection',
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const result = await EmailService.testEmailConnection();
      res.json({
        success: true,
        message: 'Email service is working correctly',
        data: result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Email service test failed',
        error: error.message
      });
    }
  }
);

// Send test email (Admin only)
router.post('/send-test',
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email address is required'
        });
      }

      const result = await EmailService.sendEmail({
        to: email,
        subject: 'Test Email from Gym Management System',
        html: `
          <h2>🎉 Email Service Test</h2>
          <p>This is a test email from your Gym Management System.</p>
          <p>If you received this email, the email service is working correctly!</p>
          <p><strong>Sent at:</strong> ${new Date().toISOString()}</p>
        `,
        text: `
          Email Service Test
          
          This is a test email from your Gym Management System.
          If you received this email, the email service is working correctly!
          
          Sent at: ${new Date().toISOString()}
        `
      });

      res.json({
        success: true,
        message: `Test email sent successfully to ${email}`,
        data: result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to send test email',
        error: error.message
      });
    }
  }
);

module.exports = router;
