import React, { useState, useEffect } from 'react';
import { eventsAPI, uploadAPI } from '../services/api';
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

// Time helpers: produce "datetime-local" values in local time and convert to UTC ISO when sending
const toInputLocal = (date) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const toUtcISOStringFromLocalString = (localDateTimeString) => {
  // localDateTimeString like "YYYY-MM-DDTHH:mm" (no timezone) → interpret as local
  const local = new Date(localDateTimeString);
  return new Date(local.getTime()).toISOString();
};

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [expandedEvents, setExpandedEvents] = useState(new Set());

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    event_date: '',
    event_time: '',
    max_participants: '',
    registration_deadline: '',
    banner_url: '',
    published: false, // Default to false so users can choose
    publish_at: ''
  });

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      location: '',
      event_date: '',
      event_time: '',
      max_participants: '',
      registration_deadline: '',
      banner_url: '',
      published: false, // Default to false so users can choose
      publish_at: ''
    });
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

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const toggleEventExpansion = (eventId) => {
    setExpandedEvents(prev => {
      const newSet = new Set(prev);
      if (newSet.has(eventId)) {
        newSet.delete(eventId);
      } else {
        newSet.add(eventId);
      }
      return newSet;
    });
  };

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await eventsAPI.getAll();
      
      if (response.data && response.data.success) {
        setEvents(response.data.data || []);
      } else {
        setEvents([]);
        toast.error('Failed to load events');
      }
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error('Error loading events');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    
    // Debug: Check authentication
    const token = localStorage.getItem('admin_token');
    console.log('🔍 Authentication Debug:', {
      hasToken: !!token,
      tokenLength: token ? token.length : 0,
      tokenPrefix: token ? token.substring(0, 20) + '...' : 'No token'
    });
    
    if (!formData.title.trim() || !formData.description.trim() || !formData.event_date || !formData.location.trim()) {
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
      const dataToSubmit = {
        ...formData,
        banner_url: formData.banner_url || null,
        max_participants: formData.max_participants ? parseInt(formData.max_participants) : null,
        published: formData.published, // Ensure this is explicitly set
        publish_at: formData.published ? null : (formData.publish_at ? toUtcISOStringFromLocalString(formData.publish_at) : null)
      };

      console.log('📤 Submitting Event Data:', {
        ...dataToSubmit,
        published: dataToSubmit.published,
        publish_at: dataToSubmit.publish_at,
        isPublishNow: formData.published,
        isScheduled: !formData.published && !!formData.publish_at
      });

      if (editingEvent) {
        await eventsAPI.update(editingEvent.id, dataToSubmit);
        toast.success('Event updated successfully');
        setShowEditModal(false);
        setEditingEvent(null);
      } else {
        await eventsAPI.create(dataToSubmit);
        toast.success('Event created successfully');
        setShowCreateModal(false);
      }

      resetForm();
      fetchEvents();
    } catch (error) {
      console.error('🚨 Event submission error:', {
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
        // Redirect to login or refresh token
      } else if (error.response?.status === 403) {
        toast.error('Access denied. Admin privileges required.');
      } else if (error.response?.data?.errors) {
        // Show validation errors
        const errorMessages = error.response.data.errors.map(err => err.message || err).join(', ');
        toast.error(`Validation errors: ${errorMessages}`);
      } else {
        toast.error(error.response?.data?.message || 'Failed to save event');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (eventItem) => {
    setEditingEvent(eventItem);
    setFormData({
      title: eventItem.title || '',
      description: eventItem.description || '',
      location: eventItem.location || '',
      event_date: eventItem.event_date ? eventItem.event_date.split('T')[0] : '',
      event_time: eventItem.event_time || '',
      max_participants: eventItem.max_participants?.toString() || '',
      registration_deadline: eventItem.registration_deadline ? eventItem.registration_deadline.split('T')[0] : '',
      banner_url: eventItem.banner_url || '',
      published: eventItem.published || false,
      publish_at: eventItem.publish_at ? new Date(eventItem.publish_at).toISOString().slice(0, 16) : ''
    });
    
    if (eventItem.banner_url) {
      setImagePreview(eventItem.banner_url);
    }
    
    setShowEditModal(true);
  };

  const handleDelete = async (eventId) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await eventsAPI.delete(eventId);
        toast.success('Event deleted successfully');
        fetchEvents();
      } catch (error) {
        console.error('Error deleting event:', error);
        toast.error('Failed to delete event');
      }
    }
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setShowEditModal(false);
    setEditingEvent(null);
    resetForm();
  };

  // Filter events based on search term
  const filteredEvents = events.filter(item =>
    item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getEventStatus = (eventItem) => {
    const eventDate = new Date(eventItem.event_date);
    const now = new Date();
    const registrationDeadline = eventItem.registration_deadline ? new Date(eventItem.registration_deadline) : null;

    if (eventDate < now) {
      return { status: 'completed', label: 'Completed', color: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600' };
    } else if (registrationDeadline && registrationDeadline < now) {
      return { status: 'registration-closed', label: 'Registration Closed', color: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 border-red-300 dark:border-red-700' };
    } else {
      return { status: 'upcoming', label: 'Open for Registration', color: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 border-green-300 dark:border-green-700' };
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Modern Header Section */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                  </svg>
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Events & Programs</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Manage gym events, workshops, and special programs</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search events..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-80 pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                  </svg>
                </div>
              </div>
              
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
                </svg>
                New Event
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Events Grid */}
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
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No events found</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {searchTerm ? 'Try adjusting your search terms.' : 'Get started by creating your first event.'}
            </p>
            {!searchTerm && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Create Your First Event
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {filteredEvents.map((eventItem) => {
              const eventStatus = getEventStatus(eventItem);
              
              return (
                <div key={eventItem.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200 overflow-hidden group">
                  {/* Event Image */}
                  {eventItem.banner_url && (
                    <div className="aspect-video w-full overflow-hidden">
                      <img
                        src={eventItem.banner_url}
                        alt={eventItem.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>
                  )}
                  
                  <div className="p-6">
                    {/* Status Badges */}
                    <div className="flex items-center justify-between mb-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${eventStatus.color}`}>
                        <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                          eventStatus.label === 'Upcoming' ? 'bg-blue-400' :
                          eventStatus.label === 'Live' ? 'bg-green-400' :
                          eventStatus.label === 'Past' ? 'bg-gray-400' :
                          'bg-red-400'
                        }`}></div>
                        {eventStatus.label}
                      </span>
                      
                      {eventItem.published ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                          Published
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                          Draft
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                      {eventItem.title}
                    </h3>

                    {/* Description Preview */}
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">
                      {eventItem.description}
                    </p>

                    {/* Event Details */}
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                        <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                        </svg>
                        {formatDate(eventItem.event_date)} at {eventItem.event_time}
                      </div>
                      
                      {eventItem.location && (
                        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                          <svg className="w-4 h-4 mr-2 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                          </svg>
                          {eventItem.location}
                        </div>
                      )}
                      
                      {eventItem.max_participants && (
                        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                          <svg className="w-4 h-4 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                          </svg>
                          Max: {eventItem.max_participants} participants
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                      <button
                        onClick={() => toggleEventExpansion(eventItem.id)}
                        className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 text-sm font-medium"
                      >
                        {expandedEvents.has(eventItem.id) ? 'Show Less' : 'View Details'}
                      </button>
                      
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEdit(eventItem)}
                          className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg transition-colors"
                          title="Edit event"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(eventItem.id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete event"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                          </svg>
                        </button>
                      </div>
                    </div>

                    {/* Expanded Content */}
                    {expandedEvents.has(eventItem.id) && (
                      <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                        <div className="prose prose-sm max-w-none dark:prose-invert">
                          <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                            {eventItem.description}
                          </p>
                        </div>
                        
                        {eventItem.banner_url && (
                          <div className="mt-4">
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Event Banner:</p>
                            <div className="w-full h-32 rounded-lg overflow-hidden">
                              <img
                                src={eventItem.banner_url}
                                alt={eventItem.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </div>
                        )}
                        
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-gray-500 dark:text-gray-400">
                          <div>
                            <p><strong>Event Date:</strong> {formatDate(eventItem.event_date)}</p>
                            <p><strong>Time:</strong> {eventItem.event_time}</p>
                            {eventItem.location && <p><strong>Location:</strong> {eventItem.location}</p>}
                          </div>
                          <div>
                            {eventItem.max_participants && <p><strong>Max Participants:</strong> {eventItem.max_participants}</p>}
                            {eventItem.registration_deadline && (
                              <p><strong>Registration Deadline:</strong> {formatDate(eventItem.registration_deadline)}</p>
                            )}
                            <p><strong>Created:</strong> {formatDateTime(eventItem.created_at)}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={handleCloseModal}
        title="Create New Event"
        maxWidth="4xl"
      >
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg border-2 border-gray-200 dark:border-gray-600">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                  Event Title *
                </label>
                <Input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className={`w-full ${largeInputStyles}`}
                  placeholder="Enter event title..."
                  required
                />
              </div>

              <div>
                <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                  Location *
                </label>
                <Input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className={`w-full ${largeInputStyles}`}
                  placeholder="Enter event location..."
                  required
                />
              </div>
            </div>

            <div>
              <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                Event Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={6}
                className={`w-full resize-vertical ${largeTextareaStyles} bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500`}
                placeholder="Describe your event..."
                required
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div>
                <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                  Event Date *
                </label>
                <Input
                  type="date"
                  value={formData.event_date}
                  onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                  className={`w-full ${largeInputStyles}`}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div>
                <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                  Event Time
                </label>
                <Input
                  type="time"
                  value={formData.event_time}
                  onChange={(e) => setFormData({ ...formData, event_time: e.target.value })}
                  className={`w-full ${largeInputStyles}`}
                />
              </div>

              <div>
                <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                  Max Participants
                </label>
                <Input
                  type="number"
                  value={formData.max_participants}
                  onChange={(e) => setFormData({ ...formData, max_participants: e.target.value })}
                  className={`w-full ${largeInputStyles}`}
                  placeholder="e.g. 50"
                  min="1"
                />
              </div>
            </div>

            <div>
              <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                Registration Deadline
              </label>
              <Input
                type="date"
                value={formData.registration_deadline}
                onChange={(e) => setFormData({ ...formData, registration_deadline: e.target.value })}
                className={`w-full ${largeInputStyles}`}
                min={new Date().toISOString().split('T')[0]}
                max={formData.event_date}
              />
            </div>

            <div>
              <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                Event Banner
              </label>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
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
                  {selectedImage && (
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {selectedImage.name}
                    </span>
                  )}
                </div>
                {imagePreview && (
                  <div className="mt-6">
                    <img
                      src={imagePreview}
                      alt="Banner Preview"
                      className="w-full h-64 object-cover rounded-xl border-2 border-gray-200 dark:border-gray-600 shadow-md"
                    />
                  </div>
                )}
                {!imagePreview && formData.banner_url && (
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
              
              <div className="flex items-center p-6 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border-2 border-green-200 dark:border-green-700">
                <input
                  type="checkbox"
                  id="published"
                  checked={formData.published}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    published: e.target.checked,
                    publish_at: e.target.checked ? '' : formData.publish_at
                  })}
                  className="h-6 w-6 text-green-600 focus:ring-green-500 border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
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
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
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
                className="bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 dark:from-green-600 dark:to-emerald-700 dark:hover:from-green-700 dark:hover:to-emerald-800 px-10 py-4 text-lg font-semibold shadow-lg"
                disabled={submitting}
              >
                {submitting ? 'Publishing…' : formData.publish_at ? 'Schedule Event' : formData.published ? 'Publish Event' : 'Save Draft'}
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={handleCloseModal}
        title="Edit Event"
        maxWidth="4xl"
      >
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg border-2 border-gray-200 dark:border-gray-600">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                  Event Title *
                </label>
                <Input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className={`w-full ${largeInputStyles}`}
                  placeholder="Enter event title..."
                  required
                />
              </div>

              <div>
                <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                  Location *
                </label>
                <Input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className={`w-full ${largeInputStyles}`}
                  placeholder="Enter event location..."
                  required
                />
              </div>
            </div>

            <div>
              <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                Event Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={6}
                className={`w-full resize-vertical ${largeTextareaStyles} bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500`}
                placeholder="Describe your event..."
                required
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div>
                <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                  Event Date *
                </label>
                <Input
                  type="date"
                  value={formData.event_date}
                  onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                  className={`w-full ${largeInputStyles}`}
                  required
                />
              </div>

              <div>
                <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                  Event Time
                </label>
                <Input
                  type="time"
                  value={formData.event_time}
                  onChange={(e) => setFormData({ ...formData, event_time: e.target.value })}
                  className={`w-full ${largeInputStyles}`}
                />
              </div>

              <div>
                <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                  Max Participants
                </label>
                <Input
                  type="number"
                  value={formData.max_participants}
                  onChange={(e) => setFormData({ ...formData, max_participants: e.target.value })}
                  className={`w-full ${largeInputStyles}`}
                  placeholder="e.g. 50"
                  min="1"
                />
              </div>
            </div>

            <div>
              <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                Registration Deadline
              </label>
              <Input
                type="date"
                value={formData.registration_deadline}
                onChange={(e) => setFormData({ ...formData, registration_deadline: e.target.value })}
                className={`w-full ${largeInputStyles}`}
                max={formData.event_date}
              />
            </div>

            <div>
              <label className={`block text-gray-700 dark:text-gray-300 ${largeLabelStyles}`}>
                Event Banner
              </label>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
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
                  {selectedImage && (
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {selectedImage.name}
                    </span>
                  )}
                </div>
                {imagePreview && (
                  <div className="mt-6">
                    <img
                      src={imagePreview}
                      alt="Banner Preview"
                      className="w-full h-64 object-cover rounded-xl border-2 border-gray-200 dark:border-gray-600 shadow-md"
                    />
                  </div>
                )}
                {!imagePreview && formData.banner_url && (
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
              
              <div className="flex items-center p-6 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border-2 border-green-200 dark:border-green-700">
                <input
                  type="checkbox"
                  id="published-edit"
                  checked={formData.published}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    published: e.target.checked,
                    publish_at: e.target.checked ? '' : formData.publish_at
                  })}
                  className="h-6 w-6 text-green-600 focus:ring-green-500 border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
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
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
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

export default Events;
