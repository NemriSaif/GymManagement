import React, { useState, useEffect, useCallback } from 'react';
import { coursesAPI, coachesAPI } from '../services/api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import toast from 'react-hot-toast';
import { Upload } from 'lucide-react';

// Custom styles for smaller, more compact inputs
const largeInputStyles = "!h-10 !py-2 !px-3 !text-sm !border !rounded-md !shadow-sm";
const largeSelectStyles = "!h-10 !py-2 !px-3 !text-sm !border !rounded-md !shadow-sm";
const largeLabelStyles = "!text-sm !font-medium !mb-1";

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedGender, setSelectedGender] = useState('');
  const [selectedCoach, setSelectedCoach] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [categories, setCategories] = useState([]);
  const [genders, setGenders] = useState([]);
  const [customCategory, setCustomCategory] = useState('');
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [editCustomCategory, setEditCustomCategory] = useState('');
  const [showEditCustomCategory, setShowEditCustomCategory] = useState(false);
  const [expandedCourse, setExpandedCourse] = useState(null);
  const [expandedCourses, setExpandedCourses] = useState(new Set());
  const [showBookingsModal, setShowBookingsModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseBookings, setCourseBookings] = useState([]);
  const [courseWaitlist, setCourseWaitlist] = useState([]);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    coach_id: '',
    start_time: '',
    end_time: '',
    capacity: '',
    category: 'fitness',
    gender: 'mixte',
    banner_url: '',
    // Course type fields
    course_type: 'one_time', // 'one_time' or 'recurring'
    // Recurring course fields
    duration_minutes: 60,
    is_recurring: false,
    recurrence_pattern: 'weekly',
    recurrence_start_date: '',
    recurrence_end_date: '',
    days_of_week: [],
    time_slot: '',
  });

  const [selectedBanner, setSelectedBanner] = useState(null);
  const [bannerPreview, setBannerPreview] = useState('');

  const handleBannerSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      setSelectedBanner(file);
      const reader = new FileReader();
      reader.onload = (ev) => setBannerPreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Normalize time inputs like HH:mm to HH:mm:ss
  const toHms = (timeValue) => {
    if (!timeValue) return '';
    return timeValue.length === 5 ? `${timeValue}:00` : timeValue;
  };

  // Filter courses based on search and filters
  const filteredCourses = courses.filter(course => {
    const matchesSearch = !searchTerm || 
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.coach?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = !selectedCategory || course.category === selectedCategory;
    const matchesGender = !selectedGender || course.gender === selectedGender;
    const matchesCoach = !selectedCoach || course.coach_id === selectedCoach;
    
    return matchesSearch && matchesCategory && matchesGender && matchesCoach;
  });

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      coach_id: '',
      start_time: '',
      end_time: '',
      capacity: '',
      category: 'fitness',
      gender: 'mixte',
      banner_url: '',
      course_type: 'one_time',
      duration_minutes: 60,
      is_recurring: false,
      recurrence_pattern: 'weekly',
      recurrence_start_date: '',
      recurrence_end_date: '',
      days_of_week: [],
      time_slot: ''
    });
  setSelectedBanner(null);
  setBannerPreview('');
    setShowCustomCategory(false);
    setCustomCategory('');
    setShowEditCustomCategory(false);
    setEditCustomCategory('');
  };

  const toggleCourseExpansion = (courseId) => {
    setExpandedCourses(prev => {
      const newSet = new Set(prev);
      if (newSet.has(courseId)) {
        newSet.delete(courseId);
      } else {
        newSet.add(courseId);
      }
      return newSet;
    });
  };

  const fetchCourses = useCallback(async () => {
    try {
      // Normalize helper to HH:mm:ss
      const toHms = (t) => {
        if (!t) return '';
        return t.length === 5 ? `${t}:00` : t;
      };
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
        search: searchTerm || undefined,
        category: selectedCategory || undefined,
        gender: selectedGender || undefined,
        coach_id: selectedCoach || undefined,
        upcoming_only: false
      };

      const [oneTimeRes, instancesRes] = await Promise.all([
        coursesAPI.getAll(params),
        coursesAPI.getUpcomingInstances({
          page: 1,
          limit: 50,
          category: selectedCategory || undefined,
          gender: selectedGender || undefined,
          coach_id: selectedCoach || undefined
        })
      ]);

      const oneTimeCourses = oneTimeRes.data.data.courses || [];
      const upcomingInstances = (instancesRes.data?.data?.instances || []).map(inst => ({
        id: inst.id,
        title: inst.template?.title || '(Recurring) Course',
        description: inst.template?.description || '',
        coach: inst.template?.coach ? { name: inst.template.coach.name } : null,
        coach_id: inst.template?.coach_id,
        start_time: inst.start_time,
        end_time: inst.end_time,
        capacity: inst.template?.capacity,
        category: inst.template?.category,
        gender: inst.template?.gender,
        banner_url: inst.template?.banner_url,
        is_recurring: true,
        template_id: inst.template_id
      }));

      // Merge and sort by upcoming start_time
      const merged = [...oneTimeCourses, ...upcomingInstances].sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
      setCourses(merged);
      setTotalPages(oneTimeRes.data.data.totalPages);
    } catch (error) {
      toast.error('Failed to fetch courses');
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, selectedCategory, selectedGender, selectedCoach]);

  const fetchCoaches = async () => {
    try {
      const response = await coachesAPI.getAll();
      setCoaches(response.data.data || []);
    } catch (error) {
      console.error('Error fetching coaches:', error);
      setCoaches([]);
      toast.error('Could not load coaches. Please check if you have admin access and coach accounts exist.');
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await coursesAPI.getCategories();
      const categoryData = response.data.data || [];
      const categoryStrings = categoryData.map(cat => 
        typeof cat === 'string' ? cat : cat.name || cat.value || 'unknown'
      );
      setCategories(categoryStrings);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories([]);
    }
  };

  const fetchGenders = async () => {
    try {
      const response = await coursesAPI.getGenders();
      const genderData = response.data.data || [];
      const genderStrings = genderData.map(genderItem => {
        if (typeof genderItem === 'string') return genderItem;
        // Normalize common shapes to a primitive string; fallback to 'mixed'
        return (
          genderItem?.value ||
          genderItem?.name ||
          genderItem?.key ||
          genderItem?.type ||
          'mixed'
        );
      });
      setGenders(genderStrings);
    } catch (error) {
      console.error('Error fetching genders:', error);
      setGenders([]);
    }
  };

  const fetchCourseBookings = async (courseId) => {
    try {
      // Check if the API method exists
      if (coursesAPI.getBookings) {
        const response = await coursesAPI.getBookings(courseId);
        setCourseBookings(response.data.bookings || []);
        setCourseWaitlist(response.data.waitlist || []);
      } else {
        // API doesn't exist yet, show empty state
        setCourseBookings([]);
        setCourseWaitlist([]);
      }
      setSelectedCourse(courses.find(c => c.id === courseId));
      setShowBookingsModal(true);
    } catch (error) {
      console.error('Error fetching course bookings:', error);
      // Don't show error toast, just show empty state
      setCourseBookings([]);
      setCourseWaitlist([]);
      setSelectedCourse(courses.find(c => c.id === courseId));
      setShowBookingsModal(true);
    }
  };

  const handleEdit = (course) => {
    const isRecurring = !!course.is_recurring && !!course.template_id;
    // For recurring, use template_id as the id to update the template
    const normalizedEditing = isRecurring ? { ...course, id: course.template_id, is_recurring: true } : course;
    setEditingCourse(normalizedEditing);
    setFormData({
      title: course.title,
      description: course.description || '',
      coach_id: course.coach_id,
      start_time: new Date(course.start_time).toISOString().slice(0, 16),
      end_time: new Date(course.end_time).toISOString().slice(0, 16),
      capacity: course.capacity.toString(),
      category: course.category,
      gender: course.gender,
      banner_url: course.banner_url || ''
    });
    setShowEditModal(true);
  };

  const handleDelete = async (course) => {
    if (window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      try {
        if (course.is_recurring && course.template_id) {
          await coursesAPI.templates.delete(course.template_id);
        } else {
          await coursesAPI.delete(course.id);
        }
        toast.success('Course deleted successfully');
        fetchCourses();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete course');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        // Handle editing existing course/template
        if (formData.course_type === 'recurring') {
          const templateData = {
            title: formData.title,
            description: formData.description,
            coach_id: formData.coach_id,
            duration_minutes: parseInt(formData.duration_minutes) || 60,
            start_time: toHms(formData.time_slot) || '09:00:00',
            capacity: parseInt(formData.capacity),
            category: formData.category,
            gender: formData.gender,
            banner_url: formData.banner_url || null,
            is_recurring: true,
            recurrence_pattern: formData.recurrence_pattern,
            recurrence_start_date: formData.recurrence_start_date,
            recurrence_end_date: formData.recurrence_end_date,
            days_of_week: formData.days_of_week,
            is_active: true
          };
          await coursesAPI.templates.update(editingCourse.id, templateData);
          toast.success('Recurring course template updated successfully');
        } else {
          // Regular course
          const courseData = {
            title: formData.title,
            description: formData.description,
            coach_id: formData.coach_id,
            start_time: formData.start_time,
            end_time: formData.end_time,
            capacity: parseInt(formData.capacity),
            category: formData.category,
            gender: formData.gender,
            banner_url: formData.banner_url || null
          };
          await coursesAPI.update(editingCourse.id, courseData);
          toast.success('Course updated successfully');
        }
        setShowEditModal(false);
      } else {
        // Handle creating new course/template
        if (formData.course_type === 'recurring') {
          const templateData = {
            title: formData.title,
            description: formData.description,
            coach_id: formData.coach_id,
            duration_minutes: parseInt(formData.duration_minutes) || 60,
            start_time: toHms(formData.time_slot) || '09:00:00',
            capacity: parseInt(formData.capacity),
            category: formData.category,
            gender: formData.gender,
            banner_url: formData.banner_url || null,
            is_recurring: true,
            recurrence_pattern: formData.recurrence_pattern,
            recurrence_start_date: formData.recurrence_start_date,
            recurrence_end_date: formData.recurrence_end_date,
            days_of_week: formData.days_of_week,
            is_active: true
          };
          await coursesAPI.templates.create(templateData);
          toast.success('Recurring course template created successfully');
        } else {
          // Regular course  
          const courseData = {
            title: formData.title,
            description: formData.description,
            coach_id: formData.coach_id,
            start_time: formData.start_time,
            end_time: formData.end_time,
            capacity: parseInt(formData.capacity),
            category: formData.category,
            gender: formData.gender,
            banner_url: formData.banner_url || null
          };
          await coursesAPI.create(courseData);
          toast.success('One-time course created successfully');
        }
        setShowCreateModal(false);
      }
      
      fetchCourses();
      resetForm();
    } catch (error) {
      console.error('Course creation/update error:', error);
      toast.error(error.response?.data?.message || 'Failed to save course');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedGender('');
    setSelectedCoach('');
    setCurrentPage(1);
  };

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  useEffect(() => {
    fetchCoaches();
    fetchCategories();
    fetchGenders();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Modern Header Section */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                  </svg>
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Courses & Programs</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Manage fitness courses and training programs</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search courses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-80 pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                  </svg>
                </div>
              </div>
              
              <button
                onClick={clearFilters}
                disabled={!searchTerm && !selectedCategory && !selectedGender && !selectedCoach}
                className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Clear Filters
              </button>
              
              <button
                onClick={() => setShowCreateModal(true)}
                disabled={coaches.length === 0}
                title={coaches.length === 0 ? "Please create coach accounts first in the Users section" : "Create new course"}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
                </svg>
                New Course
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Coach Warning */}
      {coaches.length === 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.728-.833-2.498 0L4.316 15.5c-.77.833.192 2.5 1.732 2.5z"/>
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-amber-800 dark:text-amber-200">No coaches available</h3>
                <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                  Please create coach accounts in the Users section first before creating courses.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="mb-8 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">All Categories</option>
                {categories.map(cat => {
                  const catStr = typeof cat === 'string' ? cat : (cat?.name || String(cat));
                  return (
                    <option key={catStr} value={catStr}>
                      {catStr.charAt(0).toUpperCase() + catStr.slice(1)}
                    </option>
                  );
                })}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Gender</label>
              <select
                value={selectedGender}
                onChange={(e) => setSelectedGender(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">All Genders</option>
                {genders.map((gender, index) => {
                  const genderValue = typeof gender === 'string' ? gender : String(gender || 'mixed');
                  return (
                    <option key={index} value={genderValue}>
                      {genderValue.charAt(0).toUpperCase() + genderValue.slice(1)}
                    </option>
                  );
                })}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Coach</label>
              <select
                value={selectedCoach}
                onChange={(e) => setSelectedCoach(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">All Coaches</option>
                {coaches.map(coach => (
                  <option key={coach.id} value={coach.id}>{coach.name}</option>
                ))}
              </select>
            </div>
            
            <div className="flex items-end">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {filteredCourses.length} of {courses.length} courses
              </div>
            </div>
          </div>
        </div>

        {/* Courses Grid */}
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
          ) : filteredCourses.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No courses found</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                {searchTerm ? 'Try adjusting your search terms.' : 'Get started by creating your first course.'}
              </p>
              {!searchTerm && coaches.length > 0 && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                >
                  Create Your First Course
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {filteredCourses.map((course) => (
                <div key={course.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200 overflow-hidden group">
                  {/* Course Image */}
                  {course.banner_url && (
                    <div className="aspect-video w-full overflow-hidden">
                      <img
                        src={course.banner_url}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>
                  )}
                  
                  <div className="p-6">
                    {/* Category and Gender Badges */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                          {typeof course.category === 'string' ? course.category.charAt(0).toUpperCase() + course.category.slice(1) : String(course.category || 'General')}
                        </span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                          {typeof course.gender === 'string' ? course.gender.charAt(0).toUpperCase() + course.gender.slice(1) : String(course.gender || 'Mixed')}
                        </span>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                      {course.title}
                    </h3>

                    {/* Description Preview */}
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">
                      {course.description}
                    </p>

                    {/* Course Details */}
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                        <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                        </svg>
                        Coach: {course.coach?.name || 'Not assigned'}
                      </div>
                      
                      <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                        <svg className="w-4 h-4 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        {formatDateTime(course.start_time)} - {formatDateTime(course.end_time)}
                      </div>
                      
                      {course.capacity && (
                        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                          <svg className="w-4 h-4 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                          </svg>
                          Capacity: {course.capacity} students
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                      <button
                        onClick={() => toggleCourseExpansion(course.id)}
                        className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 text-sm font-medium"
                      >
                        {expandedCourses.has(course.id) ? 'Show Less' : 'View Details'}
                      </button>
                      
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => fetchCourseBookings(course.is_recurring && course.template_id ? course.template_id : course.id)}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title="View bookings & waitlist"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                          </svg>
                        </button>
                        <button
                          onClick={() => handleEdit(course)}
                          className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg transition-colors"
                          title="Edit course"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(course)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete course"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                          </svg>
                        </button>
                      </div>
                    </div>

                    {/* Expanded Content */}
                    {expandedCourses.has(course.id) && (
                      <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                        <div className="prose prose-sm max-w-none dark:prose-invert">
                          <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                            {course.description}
                          </p>
                        </div>
                        
                        {course.banner_url && (
                          <div className="mt-4">
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Course Banner:</p>
                            <div className="w-full h-32 rounded-lg overflow-hidden">
                              <img
                                src={course.banner_url}
                                alt={course.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </div>
                        )}
                        
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-gray-500 dark:text-gray-400">
                          <div>
                            <p><strong>Category:</strong> {typeof course.category === 'string' ? course.category.charAt(0).toUpperCase() + course.category.slice(1) : String(course.category || 'General')}</p>
                            <p><strong>Gender:</strong> {typeof course.gender === 'string' ? course.gender.charAt(0).toUpperCase() + course.gender.slice(1) : String(course.gender || 'Mixed')}</p>
                            <p><strong>Schedule:</strong> {formatDateTime(course.start_time)} - {formatDateTime(course.end_time)}</p>
                          </div>
                          <div>
                            <p><strong>Coach:</strong> {course.coach?.name || 'Not assigned'}</p>
                            {course.capacity && <p><strong>Capacity:</strong> {course.capacity} students</p>}
                            <p><strong>Created:</strong> {formatDateTime(course.created_at)}</p>
                          </div>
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

      {/* Create Course Modal */}
      {showCreateModal && (
        <Modal 
          isOpen={showCreateModal} 
          onClose={() => { setShowCreateModal(false); resetForm(); }}
          title="Create New Course"
          maxWidth="4xl"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Course Type Selector */}
              <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <label className={largeLabelStyles}>Course Type</label>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, course_type: 'one_time' }))}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      formData.course_type === 'one_time'
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                    }`}
                  >
                    <div className="text-sm font-medium">One-time Course</div>
                    <div className="text-xs text-gray-500 mt-1">Single session with specific date/time</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, course_type: 'recurring' }))}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      formData.course_type === 'recurring'
                        ? 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                    }`}
                  >
                    <div className="text-sm font-medium">Recurring Course</div>
                    <div className="text-xs text-gray-500 mt-1">Weekly schedule template</div>
                  </button>
                </div>
              </div>
              
              {/* Common Fields */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className={largeLabelStyles}>Course Title</label>
                  <Input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className={largeInputStyles}
                    placeholder="Enter course title"
                    required
                  />
                </div>

                <div>
                  <label className={largeLabelStyles}>Coach</label>
                  <select
                    name="coach_id"
                    value={formData.coach_id}
                    onChange={handleInputChange}
                    className={`${largeSelectStyles} w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white`}
                    required
                  >
                    <option value="">Select a coach</option>
                    {coaches.map(coach => (
                      <option key={coach.id} value={coach.id}>
                        {coach.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={largeLabelStyles}>Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className={`${largeSelectStyles} w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white`}
                    required
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {typeof category === 'string' ? category.charAt(0).toUpperCase() + category.slice(1) : String(category || 'Fitness')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={largeLabelStyles}>Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className={`${largeSelectStyles} w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white`}
                    required
                  >
                    {genders.map((gender, index) => (
                      <option key={index} value={gender}>
                        {typeof gender === 'string' ? gender.charAt(0).toUpperCase() + gender.slice(1) : String(gender || 'Mixed')}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Conditional Time/Schedule Fields */}
                {formData.course_type === 'one_time' ? (
                  // One-time course: specific date/time
                  <>
                    <div>
                      <label className={largeLabelStyles}>Start Date & Time</label>
                      <Input
                        type="datetime-local"
                        name="start_time"
                        value={formData.start_time}
                        onChange={handleInputChange}
                        className={largeInputStyles}
                        required
                      />
                    </div>

                    <div>
                      <label className={largeLabelStyles}>End Date & Time</label>
                      <Input
                        type="datetime-local"
                        name="end_time"
                        value={formData.end_time}
                        onChange={handleInputChange}
                        className={largeInputStyles}
                        required
                      />
                    </div>
                  </>
                ) : (
                  // Recurring course: time slot and schedule
                  <>
                    <div>
                      <label className={largeLabelStyles}>Duration (minutes)</label>
                      <Input
                        type="number"
                        name="duration_minutes"
                        value={formData.duration_minutes}
                        onChange={handleInputChange}
                        className={largeInputStyles}
                        min="15"
                        max="480"
                        placeholder="60"
                        required
                      />
                    </div>

                    <div>
                      <label className={largeLabelStyles}>Time Slot</label>
                      <Input
                        type="time"
                        name="time_slot"
                        value={formData.time_slot}
                        onChange={handleInputChange}
                        className={largeInputStyles}
                        required
                      />
                    </div>

                    <div>
                      <label className={largeLabelStyles}>Schedule Start Date</label>
                      <Input
                        type="date"
                        name="recurrence_start_date"
                        value={formData.recurrence_start_date}
                        onChange={handleInputChange}
                        className={largeInputStyles}
                        required
                      />
                    </div>

                    <div>
                      <label className={largeLabelStyles}>Schedule End Date</label>
                      <Input
                        type="date"
                        name="recurrence_end_date"
                        value={formData.recurrence_end_date}
                        onChange={handleInputChange}
                        className={largeInputStyles}
                        required
                      />
                    </div>

                    <div className="col-span-2">
                      <label className={largeLabelStyles}>Days of Week</label>
                      <div className="grid grid-cols-7 gap-2 mt-2">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => (
                          <button
                            key={day}
                            type="button"
                            onClick={() => {
                              const days = formData.days_of_week || [];
                              if (days.includes(index)) {
                                setFormData(prev => ({
                                  ...prev,
                                  days_of_week: days.filter(d => d !== index)
                                }));
                              } else {
                                setFormData(prev => ({
                                  ...prev,
                                  days_of_week: [...days, index]
                                }));
                              }
                            }}
                            className={`p-2 text-xs rounded border ${
                              formData.days_of_week?.includes(index)
                                ? 'bg-blue-500 text-white border-blue-500'
                                : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600'
                            }`}
                          >
                            {day}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className={largeLabelStyles}>Capacity</label>
                  <Input
                    type="number"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleInputChange}
                    className={largeInputStyles}
                    placeholder="Maximum participants"
                    required
                  />
                </div>

                

                <div>
                  <label className={largeLabelStyles}>Banner Image</label>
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
              </div>

              <div>
                <label className={largeLabelStyles}>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className={`w-full p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white`}
                  rows="3"
                  placeholder="Course description"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-4 pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => { setShowCreateModal(false); resetForm(); }}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  Create Course
                </Button>
              </div>
            </form>
          </div>
        </Modal>
      )}

      {/* Edit Course Modal */}
      {showEditModal && (
        <Modal 
          isOpen={showEditModal} 
          onClose={() => { setShowEditModal(false); resetForm(); }}
          title="Edit Course"
          size="large"
        >
          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <label className={largeLabelStyles}>Course Title</label>
                  <Input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className={largeInputStyles}
                    placeholder="Enter course title"
                    required
                  />
                </div>

                <div>
                  <label className={largeLabelStyles}>Coach</label>
                  <select
                    name="coach_id"
                    value={formData.coach_id}
                    onChange={handleInputChange}
                    className={`${largeSelectStyles} w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white`}
                    required
                  >
                    <option value="">Select a coach</option>
                    {coaches.map(coach => (
                      <option key={coach.id} value={coach.id}>
                        {coach.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={largeLabelStyles}>Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className={`${largeSelectStyles} w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white`}
                    required
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {typeof category === 'string' ? category.charAt(0).toUpperCase() + category.slice(1) : String(category || 'General')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={largeLabelStyles}>Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className={`${largeSelectStyles} w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white`}
                    required
                  >
                    {genders.map((gender, index) => (
                      <option key={index} value={gender}>
                        {typeof gender === 'string' ? gender.charAt(0).toUpperCase() + gender.slice(1) : String(gender || 'Mixed')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={largeLabelStyles}>Start Time</label>
                  <Input
                    type="datetime-local"
                    name="start_time"
                    value={formData.start_time}
                    onChange={handleInputChange}
                    className={largeInputStyles}
                    required
                  />
                </div>

                <div>
                  <label className={largeLabelStyles}>End Time</label>
                  <Input
                    type="datetime-local"
                    name="end_time"
                    value={formData.end_time}
                    onChange={handleInputChange}
                    className={largeInputStyles}
                    required
                  />
                </div>

                <div>
                  <label className={largeLabelStyles}>Capacity</label>
                  <Input
                    type="number"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleInputChange}
                    className={largeInputStyles}
                    placeholder="Maximum participants"
                    min="1"
                    required
                  />
                </div>

                

                <div>
                  <label className={largeLabelStyles}>Banner Image</label>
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
              </div>

              <div>
                <label className={largeLabelStyles}>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className={`${largeInputStyles} w-full min-h-32 resize-vertical`}
                  placeholder="Course description"
                  rows={4}
                />
              </div>

              <div className="flex justify-end space-x-4 pt-6 border-t">
                <Button
                  type="button"
                  onClick={() => { setShowEditModal(false); resetForm(); }}
                  className="px-8 py-4 text-lg bg-gray-500 hover:bg-gray-600"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="px-8 py-4 text-lg bg-purple-600 hover:bg-purple-700"
                >
                  Update Course
                </Button>
              </div>
            </form>
          </div>
        </Modal>
      )}

      {/* Bookings Modal */}
      {showBookingsModal && (
        <Modal 
          isOpen={showBookingsModal} 
          onClose={() => setShowBookingsModal(false)}
          title={`Course Participants: ${selectedCourse?.title}`}
          size="large"
        >
          <div className="p-8">
            <div className="space-y-8">
              {/* Booked Participants */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Booked Participants ({courseBookings.length})
                  </h3>
                  {selectedCourse?.capacity && (
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Capacity: {selectedCourse.capacity}
                    </span>
                  )}
                </div>
                
                {courseBookings.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                    </svg>
                    No participants booked yet
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {courseBookings.map((booking, index) => (
                      <div key={index} className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                            </svg>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {booking.user?.name || booking.name || 'Unknown'}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {booking.user?.email || booking.email || 'No email'}
                            </p>
                            {booking.booked_at && (
                              <p className="text-xs text-gray-500 dark:text-gray-500">
                                Booked: {new Date(booking.booked_at).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Waitlist */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Waitlist ({courseWaitlist.length})
                </h3>
                
                {courseWaitlist.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    No one on waitlist
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {courseWaitlist.map((waitlistItem, index) => (
                      <div key={index} className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                            </svg>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {waitlistItem.user?.name || waitlistItem.name || 'Unknown'}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {waitlistItem.user?.email || waitlistItem.email || 'No email'}
                            </p>
                            {waitlistItem.joined_at && (
                              <p className="text-xs text-gray-500 dark:text-gray-500">
                                Joined waitlist: {new Date(waitlistItem.joined_at).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-6 border-t border-gray-200 dark:border-gray-700">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowBookingsModal(false)}
                className="px-8 py-4 text-lg"
              >
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Courses;
