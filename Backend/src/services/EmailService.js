const nodemailer = require('nodemailer');
const logger = require('../config/logger');

class EmailService {
  constructor() {
    this.transporter = null;
    this.initializeTransporter();
  }

  initializeTransporter() {
    try {
      // Validate required email environment variables
      const requiredEmailVars = ['EMAIL_HOST', 'EMAIL_PORT', 'EMAIL_USER', 'EMAIL_PASSWORD'];
      const missingEmailVars = requiredEmailVars.filter(envVar => !process.env[envVar]);

      if (missingEmailVars.length > 0) {
        logger.warn('⚠️ Email service disabled - Missing environment variables:', missingEmailVars);
        return;
      }

      this.transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT),
        secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
        tls: {
          rejectUnauthorized: false // For development, set to true in production
        }
      });

      logger.info('✅ Email service initialized successfully');
    } catch (error) {
      logger.error('❌ Failed to initialize email service:', error.message);
    }
  }

  async sendEmail({ to, subject, html, text }) {
    try {
      if (!this.transporter) {
        throw new Error('Email service not initialized - check environment variables');
      }

      const mailOptions = {
        from: `"${process.env.EMAIL_FROM_NAME || 'Gym Management'}" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
        text
      };

      const info = await this.transporter.sendMail(mailOptions);
      logger.info(`✅ Email sent successfully to ${to}:`, info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      logger.error(`❌ Failed to send email to ${to}:`, error.message);
      throw error;
    }
  }

  async sendInvitationEmail(email, token, adminName) {
    try {
      const invitationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/register/${token}`;
      
      const subject = 'Welcome to Our Gym - Complete Your Registration';
      
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Gym Registration Invitation</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .btn { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .btn:hover { background: #5a6fd8; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🏋️‍♂️ Welcome to Our Gym!</h1>
              <p>You've been invited to join our fitness community</p>
            </div>
            <div class="content">
              <h2>Hello!</h2>
              <p>Great news! <strong>${adminName}</strong> has invited you to join our gym management system.</p>
              
              <p>To complete your registration and gain access to our platform, please click the button below:</p>
              
              <div style="text-align: center;">
                <a href="${invitationUrl}" class="btn">Complete Registration</a>
              </div>
              
              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; background: #e9ecef; padding: 10px; border-radius: 5px;">
                ${invitationUrl}
              </p>
              
              <div class="warning">
                <strong>⚠️ Important:</strong>
                <ul>
                  <li>This invitation link is for <strong>single use only</strong></li>
                  <li>The link will expire in <strong>7 days</strong></li>
                  <li>Please complete your registration as soon as possible</li>
                </ul>
              </div>
              
              <h3>What's Next?</h3>
              <p>Once you complete your registration, you'll be able to:</p>
              <ul>
                <li>📅 Book classes and training sessions</li>
                <li>💬 Chat with trainers and other members</li>
                <li>📊 Track your fitness progress</li>
                <li>🏆 Earn badges and achievements</li>
                <li>📰 Stay updated with gym news and events</li>
              </ul>
              
              <p>If you have any questions or need assistance, feel free to contact our support team.</p>
            </div>
            <div class="footer">
              <p>© 2025 Gym Management System. All rights reserved.</p>
              <p>This is an automated message, please do not reply to this email.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      const text = `
        Welcome to Our Gym!
        
        You've been invited by ${adminName} to join our gym management system.
        
        To complete your registration, please visit: ${invitationUrl}
        
        Important:
        - This invitation link is for single use only
        - The link will expire in 7 days
        - Please complete your registration as soon as possible
        
        If you have any questions, please contact our support team.
        
        © 2025 Gym Management System
      `;

      return await this.sendEmail({ to: email, subject, html, text });
    } catch (error) {
      logger.error('Failed to send invitation email:', error.message);
      throw error;
    }
  }

  async testEmailConnection() {
    try {
      if (!this.transporter) {
        throw new Error('Email service not initialized');
      }

      await this.transporter.verify();
      logger.info('✅ Email service connection verified successfully');
      return { success: true, message: 'Email service is working correctly' };
    } catch (error) {
      logger.error('❌ Email service connection test failed:', error.message);
      throw error;
    }
  }
}

module.exports = new EmailService();
