import React, { useState, useEffect } from 'react';
import { newsAPI, uploadAPI } from '../services/api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import toast from 'react-hot-toast';
import { Upload } from 'lucide-react';

// Custom styles for smaller, more compact inputs
const largeInputStyles = "!h-10 !py-2 !px-3 !text-sm !border !rounded-md !shadow-sm";
const largeTextareaStyles = "!py-2 !px-3 !text-sm !border !rounded-md !shadow-sm min-h-[80px]";
const largeLabelStyles = "!text-sm !font-medium !mb-1";

// Time helpers
const toUtcISOStringFromLocalString = (localDateTimeString) => {
  const local = new Date(localDateTimeString);
  return new Date(local.getTime()).toISOString();
};

const News = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingNews, setEditingNews] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [selectedBanner, setSelectedBanner] = useState(null);
  const [bannerPreview, setBannerPreview] = useState('');
  const [expandedNews, setExpandedNews] = useState(new Set());

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    banner_url: '',
    published: false, // Default to false so users can choose
    publish_at: ''
  });

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      banner_url: '',
      published: false, // Default to false so users can choose
      publish_at: ''
    });
    setSelectedBanner(null);
    setBannerPreview('');
    setSelectedImage(null);
    setImagePreview('');
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const toggleNewsExpansion = (newsId) => {
    setExpandedNews(prev => {
      const newSet = new Set(prev);
      if (newSet.has(newsId)) {
        newSet.delete(newsId);
      } else {
        newSet.add(newsId);
      }
      return newSet;
    });
  };

  const fetchNews = async () => {
    try {
      setLoading(true);
      const response = await newsAPI.getAll();
      
      if (response.data && response.data.success) {
        setNews(response.data.data || []);
      } else {
        setNews([]);
        toast.error('Failed to load news');
      }
    } catch (error) {
      console.error('Error fetching news:', error);
      toast.error('Error loading news');
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('Image size should be less than 5MB');
        return;
      }

      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async () => {
    if (!selectedImage) return null;

    try {
      const uploadResponse = await uploadAPI.uploadImage(selectedImage);
      if (uploadResponse.data && uploadResponse.data.success) {
        return uploadResponse.data.url;
      }
      throw new Error('Upload failed');
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
      throw error;
    }
  };

  const handleBannerSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Please select a valid image file (JPEG, PNG, GIF, WebP)');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }

      setSelectedBanner(file);
      const reader = new FileReader();
      reader.onload = (e) => setBannerPreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const uploadBanner = async () => {
    if (!selectedBanner) return null;

    try {
      const formData = new FormData();
      formData.append('image', selectedBanner);
      
      const uploadResponse = await uploadAPI.uploadImage(selectedBanner);
      if (uploadResponse.data && uploadResponse.data.success) {
        return uploadResponse.data.url;
      }
      throw new Error('Banner upload failed');
    } catch (error) {
      console.error('Error uploading banner:', error);
      toast.error('Failed to upload banner image');
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    
    // Debug: Check authentication
    const token = localStorage.getItem('admin_token');
    console.log('🔍 News Authentication Debug:', {
      hasToken: !!token,
      tokenLength: token ? token.length : 0,
      tokenPrefix: token ? token.substring(0, 20) + '...' : 'No token'
    });
    
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate scheduled publish time (15-minute minimum delay; local-aware)
    if (!formData.published && formData.publish_at) {
      const scheduledLocal = new Date(formData.publish_at);
      const minLocal = new Date(Date.now() + 15 * 60 * 1000);
      if (scheduledLocal < minLocal) {
        toast.error('Scheduled publication time must be at least 15 minutes from now');
        return;
      }
    }

    try {
      // Upload banner if selected
      let bannerUrl = formData.banner_url; // Keep existing URL if editing
      if (selectedBanner) {
        bannerUrl = await uploadBanner();
      }
      
      const dataToSubmit = {
        ...formData,
        banner_url: bannerUrl || null,
        published: formData.published, // Ensure this is explicitly set
        publish_at: formData.published ? null : (formData.publish_at ? toUtcISOStringFromLocalString(formData.publish_at) : null)
      };

      console.log('📤 Submitting News Data:', {
        ...dataToSubmit,
        published: dataToSubmit.published,
        publish_at: dataToSubmit.publish_at,
        isPublishNow: formData.published,
        isScheduled: !formData.published && !!formData.publish_at
      });

      if (editingNews) {
        await newsAPI.update(editingNews.id, dataToSubmit);
        toast.success('News updated successfully');
        setShowEditModal(false);
        setEditingNews(null);
      } else {
        await newsAPI.create(dataToSubmit);
        toast.success('News created successfully');
        setShowCreateModal(false);
      }

      resetForm();
      fetchNews();
    } catch (error) {
      console.error('🚨 News submission error:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        message: error.response?.data?.message,
        data: error.response?.data,
        url: error.config?.url,
        method: error.config?.method
      });
      
      // Show specific error messages
      if (error.response?.status === 401) {
        toast.error('Authentication failed. Please log in again.');
      } else if (error.response?.status === 403) {
        toast.error('Access denied. Admin privileges required.');
      } else if (error.response?.data?.errors) {
        // Show validation errors
        const errorMessages = error.response.data.errors.map(err => err.message || err).join(', ');
        toast.error(`Validation errors: ${errorMessages}`);
      } else {
        toast.error(error.response?.data?.message || 'Failed to save news');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (newsItem) => {
    setEditingNews(newsItem);
    setFormData({
      title: newsItem.title || '',
      content: newsItem.content || '',
      banner_url: newsItem.banner_url || '',
      published: newsItem.published || false,
      publish_at: newsItem.publish_at ? new Date(newsItem.publish_at).toISOString().slice(0, 16) : ''
    });
    
    if (newsItem.banner_url) {
      setBannerPreview(newsItem.banner_url);
    }
    
    setShowEditModal(true);
  };

  const handleDelete = async (newsId) => {
    if (window.confirm('Are you sure you want to delete this news article?')) {
      try {
        await newsAPI.delete(newsId);
        toast.success('News deleted successfully');
        fetchNews();
      } catch (error) {
        console.error('Error deleting news:', error);
        toast.error('Failed to delete news');
      }
    }
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setShowEditModal(false);
    setEditingNews(null);
    resetForm();
  };

  // Filter news based on search term
  const filteredNews = news.filter(item =>
    item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.content?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Modern Header Section */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"/>
                  </svg>
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">News & Articles</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Manage your news articles and announcements</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search articles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-80 pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                  </svg>
                </div>
              </div>
              
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
                </svg>
                New Article
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* News Grid */}
      <div className="space-y-6">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 animate-pulse">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-4"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"/>
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No articles found</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {searchTerm ? 'Try adjusting your search terms.' : 'Get started by creating your first news article.'}
            </p>
            {!searchTerm && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Create Your First Article
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {filteredNews.map((newsItem) => (
              <div key={newsItem.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200 overflow-hidden group">
                {/* Article Image */}
                {newsItem.banner_url && (
                  <div className="aspect-video w-full overflow-hidden">
                    <img
                      src={newsItem.banner_url}
                      alt={newsItem.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                )}
                
                <div className="p-6">
                  {/* Status Badge */}
                  <div className="flex items-center justify-between mb-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      newsItem.published 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                    }`}>
                      <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                        newsItem.published ? 'bg-green-400' : 'bg-yellow-400'
                      }`}></div>
                      {newsItem.published ? 'Published' : 'Draft'}
                    </span>
                    
                    {newsItem.publish_at && new Date(newsItem.publish_at) > new Date() && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        Scheduled
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                    {newsItem.title}
                  </h3>

                  {/* Content Preview */}
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">
                    {newsItem.content}
                  </p>

                  {/* Meta Info */}
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-4">
                    <span>
                      {newsItem.publish_at 
                        ? `Scheduled: ${formatDateTime(newsItem.publish_at)}`
                        : `Created: ${formatDateTime(newsItem.created_at)}`
                      }
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                    <button
                      onClick={() => toggleNewsExpansion(newsItem.id)}
                      className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium"
                    >
                      {expandedNews.has(newsItem.id) ? 'Show Less' : 'Read More'}
                    </button>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(newsItem)}
                        className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg transition-colors"
                        title="Edit article"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(newsItem.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        title="Delete article"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Expanded Content */}
                  {expandedNews.has(newsItem.id) && (
                    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                      <div className="prose prose-sm max-w-none dark:prose-invert">
                        <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                          {newsItem.content}
                        </p>
                      </div>
                      
                      {newsItem.banner_url && (
                        <div className="mt-4">
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Featured Image:</p>
                          <div className="w-full h-32 rounded-lg overflow-hidden">
                            <img
                              src={newsItem.banner_url}
                              alt={newsItem.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      )}
                      
                      <div className="mt-4 text-xs text-gray-500 dark:text-gray-400 space-y-1">
                        <p><strong>Created:</strong> {formatDateTime(newsItem.created_at)}</p>
                        {newsItem.updated_at && newsItem.updated_at !== newsItem.created_at && (
                          <p><strong>Last Updated:</strong> {formatDateTime(newsItem.updated_at)}</p>
                        )}
                        {newsItem.publish_at && (
                          <p><strong>Publish Date:</strong> {formatDateTime(newsItem.publish_at)}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
      <Modal
        isOpen={showCreateModal}
        onClose={handleCloseModal}
        title="Create News Article"
        maxWidth="4xl"
      >
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg border-2 border-gray-200 dark:border-gray-600">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                Article Title *
              </label>
              <Input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className={`w-full ${largeInputStyles}`}
                placeholder="Enter compelling news title..."
                required
              />
            </div>

            <div>
              <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                Article Content *
              </label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={8}
                className={`w-full resize-vertical ${largeTextareaStyles} bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500`}
                placeholder="Write your news article content here..."
                required
              />
            </div>

            <div>
              <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                Banner Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="w-full px-6 py-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 file:mr-4 file:py-3 file:px-6 file:rounded-lg file:border-0 file:text-base file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900/50 dark:file:text-blue-300"
              />
              {imagePreview && (
                <div className="mt-6">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-64 object-cover rounded-xl border-2 border-gray-200 dark:border-gray-600 shadow-md"
                  />
                </div>
              )}
            </div>

            {/* Publishing Options */}
            <div className="space-y-6 border-t-2 border-gray-200 dark:border-gray-700 pt-8">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
                <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Publishing Options
              </h3>
              
              <div className="flex items-center p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border-2 border-blue-200 dark:border-blue-700">
                <input
                  type="checkbox"
                  id="published"
                  checked={formData.published}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    published: e.target.checked,
                    publish_at: e.target.checked ? '' : formData.publish_at
                  })}
                  className="h-6 w-6 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
                />
                <label htmlFor="published" className="ml-4 block text-xl font-semibold text-gray-900 dark:text-gray-100">
                  Publish immediately
                </label>
              </div>

              {!formData.published && (
                <div className="p-8 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl border-2 border-purple-200 dark:border-purple-700">
                  <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                    Schedule Publication
                  </label>
                  <Input
                    type="datetime-local"
                    value={formData.publish_at}
                    onChange={(e) => setFormData({ ...formData, publish_at: e.target.value })}
                    className={`w-full ${largeInputStyles}`}
                    min={new Date().toISOString().slice(0, 16)}
                  />
                  <p className="mt-4 text-base text-purple-600 dark:text-purple-400 flex items-center gap-2">
                    Leave empty to save as draft for later
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-6 pt-8">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseModal}
                className="px-10 py-4 text-lg font-medium"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 dark:from-blue-600 dark:to-blue-700 dark:hover:from-blue-700 dark:hover:to-blue-800 px-10 py-4 text-lg font-semibold shadow-lg"
                disabled={submitting}
              >
                {submitting ? 'Publishing…' : formData.publish_at ? 'Schedule Article' : formData.published ? 'Publish Now' : 'Save Draft'}
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={handleCloseModal}
        title="Edit News Article"
        maxWidth="4xl"
      >
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg border-2 border-gray-200 dark:border-gray-600">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                Article Title *
              </label>
              <Input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className={`w-full ${largeInputStyles}`}
                placeholder="Enter article title"
                required
              />
            </div>

            <div>
              <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                Content *
              </label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={8}
                className={`w-full resize-vertical ${largeTextareaStyles} bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500`}
                placeholder="Write your news article content here..."
                required
              />
            </div>

            <div>
              <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                Banner Image
              </label>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBannerSelect}
                    className="hidden"
                    ref={(ref) => {
                      if (ref) {
                        ref.bannerFileInput = ref;
                      }
                    }}
                  />
                  <Button
                    type="button"
                    onClick={() => document.querySelector('input[type="file"][accept="image/*"]').click()}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Choose Banner Image
                  </Button>
                  {selectedBanner && (
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {selectedBanner.name}
                    </span>
                  )}
                </div>
                {bannerPreview && (
                  <div className="mt-6">
                    <img
                      src={bannerPreview}
                      alt="Banner Preview"
                      className="w-full h-64 object-cover rounded-xl border-2 border-gray-200 dark:border-gray-600 shadow-md"
                    />
                  </div>
                )}
                {!bannerPreview && formData.banner_url && (
                  <div className="mt-6">
                    <img
                      src={formData.banner_url}
                      alt="Current Banner"
                      className="w-full h-64 object-cover rounded-xl border-2 border-gray-200 dark:border-gray-600 shadow-md"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Publishing Options */}
            <div className="space-y-6 border-t-2 border-gray-200 dark:border-gray-700 pt-8">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
                <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.5 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Publishing Options
              </h3>
              
              <div className="flex items-center p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border-2 border-blue-200 dark:border-blue-700">
                <input
                  type="checkbox"
                  id="published"
                  checked={formData.published}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    published: e.target.checked,
                    publish_at: e.target.checked ? '' : formData.publish_at
                  })}
                  className="h-6 w-6 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
                />
                <label htmlFor="published" className="ml-4 block text-xl font-semibold text-gray-900 dark:text-gray-100">
                  Publish immediately
                </label>
              </div>

              {!formData.published && (
                <div className="p-8 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl border-2 border-purple-200 dark:border-purple-700">
                  <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                    Schedule Publication
                  </label>
                  <Input
                    type="datetime-local"
                    value={formData.publish_at}
                    onChange={(e) => setFormData({ ...formData, publish_at: e.target.value })}
                    className={`w-full ${largeInputStyles}`}
                    min={new Date().toISOString().slice(0, 16)}
                  />
                  <p className="mt-4 text-base text-purple-600 dark:text-purple-400 flex items-center gap-2">
                    Leave empty to save as draft for later
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-6 pt-8">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseModal}
                className="px-10 py-4 text-lg font-medium"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 dark:from-blue-600 dark:to-blue-700 dark:hover:from-blue-700 dark:hover:to-blue-800 px-10 py-4 text-lg font-semibold shadow-lg"
              >
                {formData.publish_at ? 'Schedule Article' : formData.published ? 'Publish Now' : 'Save Draft'}
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={handleCloseModal}
        title="Edit News Article"
        maxWidth="4xl"
      >
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg border-2 border-gray-200 dark:border-gray-600">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                Article Title *
              </label>
              <Input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className={`w-full ${largeInputStyles}`}
                placeholder="Enter compelling news title..."
                required
              />
            </div>

            <div>
              <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                Article Content *
              </label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={8}
                className={`w-full resize-vertical ${largeTextareaStyles} bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500`}
                placeholder="Write your news article content here..."
                required
              />
            </div>

            <div>
              <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                Banner Image
              </label>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBannerSelect}
                    className="hidden"
                    ref={(ref) => {
                      if (ref) {
                        ref.bannerFileInput = ref;
                      }
                    }}
                  />
                  <Button
                    type="button"
                    onClick={() => document.querySelector('input[type="file"][accept="image/*"]').click()}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Choose Banner Image
                  </Button>
                  {selectedBanner && (
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {selectedBanner.name}
                    </span>
                  )}
                </div>
                {bannerPreview && (
                  <div className="mt-6">
                    <img
                      src={bannerPreview}
                      alt="Banner Preview"
                      className="w-full h-64 object-cover rounded-xl border-2 border-gray-200 dark:border-gray-600 shadow-md"
                    />
                  </div>
                )}
                {!bannerPreview && formData.banner_url && (
                  <div className="mt-6">
                    <img
                      src={formData.banner_url}
                      alt="Current Banner"
                      className="w-full h-64 object-cover rounded-xl border-2 border-gray-200 dark:border-gray-600 shadow-md"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Publishing Options */}
            <div className="space-y-6 border-t-2 border-gray-200 dark:border-gray-700 pt-8">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
                Publishing Options
              </h3>
              
              <div className="flex items-center p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border-2 border-blue-200 dark:border-blue-700">
                <input
                  type="checkbox"
                  id="published-edit"
                  checked={formData.published}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    published: e.target.checked,
                    publish_at: e.target.checked ? '' : formData.publish_at
                  })}
                  className="h-6 w-6 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
                />
                <label htmlFor="published-edit" className="ml-4 block text-xl font-semibold text-gray-900 dark:text-gray-100">
                  Publish immediately
                </label>
              </div>

              {!formData.published && (
                <div className="p-8 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl border-2 border-purple-200 dark:border-purple-700">
                  <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                    Schedule Publication
                  </label>
                  <Input
                    type="datetime-local"
                    value={formData.publish_at}
                    onChange={(e) => setFormData({ ...formData, publish_at: e.target.value })}
                    className={`w-full ${largeInputStyles}`}
                    min={new Date().toISOString().slice(0, 16)}
                  />
                  <p className="mt-4 text-base text-purple-600 dark:text-purple-400 flex items-center gap-2">
                    Leave empty to save as draft for later
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-6 pt-8">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseModal}
                className="px-10 py-4 text-lg font-medium"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 dark:from-amber-600 dark:to-orange-600 dark:hover:from-amber-700 dark:hover:to-orange-700 px-10 py-4 text-lg font-semibold shadow-lg"
                disabled={submitting}
              >
                {submitting ? 'Saving…' : formData.publish_at ? 'Schedule Update' : formData.published ? 'Update & Publish' : 'Update Draft'}
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
};

export default News;
