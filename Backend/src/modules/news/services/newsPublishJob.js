const { Op } = require('sequelize');
const News = require('../models/News');
const User = require('../../users/models/User');
const EmailService = require('../../../services/EmailService');

async function processNewsScheduledPublishing() {
  const now = new Date();
  const newsList = await News.findAll({ where: { published: false, publish_at: { [Op.lte]: now } } });
  if (newsList.length > 0) {
    const users = await User.findAll({ attributes: ['email', 'name'] });
    for (const news of newsList) {
      await news.update({ published: true });
      const emailPromises = users.filter(u => u.email).map(user =>
        EmailService.sendEmail({
          to: user.email,
          subject: `News Update: ${news.title}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; border-radius: 10px; overflow: hidden;">
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
                <h1>News Update: ${news.title}</h1>
              </div>
              <div style="padding: 30px;">
                <p>Dear <strong>${user.name}</strong>,</p>
                <p>There's a new announcement:</p>
                <h2>${news.title}</h2>
                <p>${news.content}</p>
                <div style="margin-top: 30px; text-align: center;">
                  <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px;">View News</a>
                </div>
              </div>
              <div style="background: #eee; color: #666; text-align: center; padding: 15px; font-size: 13px;">Thank you for being part of our gym community.</div>
            </div>
          `,
          text: `Dear ${user.name},\nThere's a new announcement: ${news.title}\n${news.content}`
        })
      );
      await Promise.all(emailPromises);
    }
  }
}

module.exports = { processNewsScheduledPublishing }; 