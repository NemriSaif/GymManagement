const NewsService = require('../services/NewsService');
const logger = require('../../../config/logger');

class NewsController {
  async createNews(req, res, next) {
    try {
      const adminId = req.user.id;
      const news = await NewsService.createNews(req.body, adminId);
      res.status(201).json({ success: true, data: news });
    } catch (error) {
      logger.error('Create news error:', error);
      next(error);
    }
  }

  async getAllNews(req, res, next) {
    try {
      const news = await NewsService.getAllNews();
      res.json({ success: true, data: news });
    } catch (error) {
      logger.error('Get all news error:', error);
      next(error);
    }
  }

  async getNewsById(req, res, next) {
    try {
      const news = await NewsService.getNewsById(req.params.id);
      res.json({ success: true, data: news });
    } catch (error) {
      logger.error('Get news by ID error:', error);
      next(error);
    }
  }

  async updateNews(req, res, next) {
    try {
      const adminId = req.user.id;
      const news = await NewsService.updateNews(req.params.id, req.body, adminId);
      res.json({ success: true, data: news });
    } catch (error) {
      logger.error('Update news error:', error);
      next(error);
    }
  }

  async deleteNews(req, res, next) {
    try {
      const adminId = req.user.id;
      await NewsService.deleteNews(req.params.id, adminId);
      res.json({ success: true, message: 'News deleted successfully' });
    } catch (error) {
      logger.error('Delete news error:', error);
      next(error);
    }
  }
}

module.exports = new NewsController(); 