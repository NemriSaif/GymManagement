const News = require('../models/News');
const logger = require('../../../config/logger');
const User = require('../../users/models/User');
const EmailService = require('../../../services/EmailService');

class NewsService {
  async createNews(data, adminId) {
    const now = new Date();
    const publishAt = data.publish_at ? new Date(data.publish_at) : now;
    const published = publishAt <= now;
    const news = await News.create({ ...data, created_by: adminId, publish_at: publishAt, published });
    logger.info(`News created by admin ${adminId}: ${news.id}`);
    // Notify all users only if published immediately
    if (published) {
      const users = await User.findAll({ attributes: ['email', 'name'] });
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
    return news;
  }

  async getAllNews() {
    return await News.findAll({ order: [['created_at', 'DESC']] });
  }

  async getNewsById(id) {
    const news = await News.findByPk(id);
    if (!news) throw new Error('News not found');
    return news;
  }

  async updateNews(id, data, adminId) {
    const news = await News.findByPk(id);
    if (!news) throw new Error('News not found');
    let publishAt = news.publish_at;
    if (data.publish_at) publishAt = new Date(data.publish_at);
    const now = new Date();
    const published = publishAt <= now;
    await news.update({ ...data, publish_at: publishAt, published });
    logger.info(`News updated by admin ${adminId}: ${news.id}`);
    return news;
  }

  async deleteNews(id, adminId) {
    const news = await News.findByPk(id);
    if (!news) throw new Error('News not found');
    await news.destroy();
    logger.info(`News deleted by admin ${adminId}: ${id}`);
    return true;
  }
}

module.exports = new NewsService(); 