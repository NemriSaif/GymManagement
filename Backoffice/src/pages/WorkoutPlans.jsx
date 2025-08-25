import React, { useState, useEffect } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import toast from 'react-hot-toast';
import { workoutPlansAPI, usersAPI } from '../services/api';

// Custom styles for smaller, more compact inputs
const largeInputStyles = "!h-10 !py-2 !px-3 !text-sm !border !rounded-md !shadow-sm";
const largeTextareaStyles = "!py-2 !px-3 !text-sm !border !rounded-md !shadow-sm min-h-[80px]";
const largeLabelStyles = "!text-sm !font-medium !mb-1";

const WorkoutPlans = () => {
  const [workoutPlans, setWorkoutPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [expandedPlans, setExpandedPlans] = useState(new Set());
  const [coaches, setCoaches] = useState([]);
  const [clients, setClients] = useState([]);

  // Form state for editing
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    level: 'beginner',
    category: 'strength',
    duration_weeks: '',
    days_per_week: 3,
    exercises: [],
    created_by: 'Admin',
    coach_id: '',
    client_id: ''
  });

  const [exerciseForm, setExerciseForm] = useState({
    name: '',
    sets: '',
    reps: '',
    weight: '',
    rest_time: '',
    instructions: ''
  });

  // Constants
  const levels = ['beginner', 'intermediate', 'advanced'];
  const categories = ['strength', 'cardio', 'flexibility', 'full_body', 'upper_body', 'lower_body'];

  useEffect(() => {
    fetchWorkoutPlans();
    fetchCoachesAndClients();
  }, [currentPage, searchTerm]);

  const fetchCoachesAndClients = async () => {
    try {
      console.log('Fetching users...');
      const response = await usersAPI.getAll();
      console.log('Users API response:', response);
      
      if (response.data && response.data.success && response.data.data) {
        const users = response.data.data;
        const coachList = users.filter(user => user.role === 'coach');
        const clientList = users.filter(user => user.role === 'client');
        
        console.log('Found coaches:', coachList.length);
        console.log('Found clients:', clientList.length);
        
        setCoaches(coachList);
        setClients(clientList);
      } else {
        console.error('Unexpected API response structure:', response);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchWorkoutPlans = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
        ...(searchTerm && { search: searchTerm })
      };
      
      const response = await workoutPlansAPI.getAll(params);
      setWorkoutPlans(response.data.data || []);
      
      if (response.data.pagination) {
        setTotalPages(response.data.pagination.totalPages);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching workout plans:', error);
      toast.error('Failed to fetch workout plans');
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedLevel('');
    setSelectedCategory('');
    setCurrentPage(1);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      level: 'beginner',
      category: 'strength',
      duration_weeks: '',
      days_per_week: 3,
      exercises: [],
      created_by: 'Admin'
    });
    setExerciseForm({
      name: '',
      sets: '',
      reps: '',
      weight: '',
      rest_time: '',
      instructions: ''
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleExerciseChange = (e) => {
    const { name, value } = e.target;
    setExerciseForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const [currentDay, setCurrentDay] = useState(1);

  const addExercise = () => {
    if (!exerciseForm.name || !exerciseForm.sets || !exerciseForm.reps) {
      toast.error('Please fill in exercise name, sets, and reps');
      return;
    }

    setFormData(prev => ({
      ...prev,
      exercises: [...prev.exercises, { ...exerciseForm, day: currentDay }]
    }));
    
    setExerciseForm({
      name: '',
      sets: '',
      reps: '',
      weight: '',
      rest_time: '',
      instructions: ''
    });
  };

  const removeExercise = (index) => {
    setFormData(prev => ({
      ...prev,
      exercises: prev.exercises.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim() || !formData.duration_weeks) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (formData.exercises.length === 0) {
      toast.error('Please add at least one exercise');
      return;
    }

    try {
      if (editingPlan) {
        await workoutPlansAPI.update(editingPlan.id, formData);
        toast.success('Workout plan updated successfully');
        setShowEditModal(false);
        setEditingPlan(null);
      } else {
        await workoutPlansAPI.create(formData);
        toast.success('Workout plan created successfully');
        setShowCreateModal(false);
      }
      
      resetForm();
      fetchWorkoutPlans();
    } catch (error) {
      console.error('Error:', error);
      toast.error(`Failed to ${editingPlan ? 'update' : 'create'} workout plan`);
    }
  };

  const handleEdit = (plan) => {
    setFormData({
      title: plan.title || '',
      description: plan.description || '',
      level: plan.level || 'beginner',
      category: plan.category || 'strength',
      duration_weeks: plan.duration_weeks || '',
      days_per_week: plan.days_per_week || 3,
      exercises: Array.isArray(plan.exercises) ? plan.exercises : [],
      created_by: plan.created_by || 'Admin',
      coach_id: plan.coach_id || '',
      client_id: plan.client_id || ''
    });
    setEditingPlan(plan);
    setShowEditModal(true);
  };

  const handleDelete = async (planId) => {
    if (window.confirm('Are you sure you want to delete this workout plan?')) {
      try {
        await workoutPlansAPI.delete(planId);
        toast.success('Workout plan deleted successfully');
        fetchWorkoutPlans();
      } catch (error) {
        console.error('Error deleting workout plan:', error);
        toast.error('Failed to delete workout plan');
      }
    }
  };

  const togglePlanExpansion = (planId) => {
    setExpandedPlans(prev => {
      const newExpanded = new Set(prev);
      if (newExpanded.has(planId)) {
        newExpanded.delete(planId);
      } else {
        newExpanded.add(planId);
      }
      return newExpanded;
    });
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setShowEditModal(false);
    setEditingPlan(null);
    resetForm();
  };

  const getLevelColor = (level) => {
    switch (level) {
      case 'beginner':
        return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 border-green-300 dark:border-green-700';
      case 'intermediate':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 border-yellow-300 dark:border-yellow-700';
      case 'advanced':
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 border-red-300 dark:border-red-700';
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600';
    }
  };

  // Filter workout plans based on search term, level, and category
  const filteredPlans = workoutPlans.filter(plan => {
    const matchesSearch = !searchTerm || 
      plan.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plan.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plan.created_by.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesLevel = !selectedLevel || plan.level === selectedLevel;
    const matchesCategory = !selectedCategory || plan.category === selectedCategory;
    
    return matchesSearch && matchesLevel && matchesCategory;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading workout plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Modern Header Section */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/>
                  </svg>
                </div>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Workout Plans</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Manage workout plans created by coaches for their clients</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                </svg>
                <span>Create Plan</span>
              </button>
              
              <div className="bg-orange-50 dark:bg-orange-900/30 px-4 py-2 rounded-lg">
                <span className="text-orange-600 dark:text-orange-400 font-semibold">{workoutPlans.length} Plans</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters Section */}
        <Card className="mb-8">
          <div className="p-6">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
              <div className="flex-1 min-w-0">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="Search workout plans..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  />
                </div>
              </div>
              
              <div className="flex gap-4 items-center">
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">All Levels</option>
                  {levels.map(level => (
                    <option key={level} value={level}>
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </option>
                  ))}
                </select>
                
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </option>
                  ))}
                </select>
                
                <Button
                  onClick={clearFilters}
                  variant="outline"
                  className="whitespace-nowrap"
                  disabled={!searchTerm && !selectedLevel && !selectedCategory}
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Workout Plans Grid - single wide card for better readability */}
        <div className="grid grid-cols-1 gap-10">
          {workoutPlans.length === 0 ? (
            <div className="col-span-full">
              <Card>
                <div className="p-12 text-center">
                  <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/>
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No workout plans found</h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">Workout plans created by coaches will appear here.</p>
                </div>
              </Card>
            </div>
          ) : (
            filteredPlans.map((plan) => (
              <Card key={plan.id} className="hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
                <div className="p-8">
                  {/* Header with badges */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-3">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                          {plan.level || 'Beginner'}
                        </span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                          {plan.category || 'General'}
                        </span>
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{plan.title}</h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">{plan.description}</p>
                    </div>
                  </div>
                  
                  {/* Coach and Client Info */}
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400 mb-1">Coach</p>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {plan.coach?.name || 'Unknown Coach'}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400 mb-1">Client</p>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {plan.client?.name || 'Unknown Client'}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Duration and exercises count */}
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-6">
                    <span className="flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                      {plan.duration_weeks ? `${plan.duration_weeks} weeks` : 'No duration set'}
                    </span>
                    <span className="flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                      </svg>
                      {plan.exercises?.length || 0} exercises • {plan.days_per_week || 3} days/week
                    </span>
                  </div>
                  
                  {/* Action buttons */}
                  <div className="flex items-center space-x-2">
                    <Button
                      onClick={() => togglePlanExpansion(plan.id)}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={expandedPlans.has(plan.id) ? "M19 14l-7-7m0 0l-7 7m7-7v18" : "M19 14l-7 7m0 0l-7-7m7 7V3"}/>
                      </svg>
                      {expandedPlans.has(plan.id) ? 'Hide' : 'Show'} Exercises
                    </Button>
                    <Button
                      onClick={() => handleEdit(plan)}
                      variant="outline"
                      size="sm"
                      className="px-3"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                      </svg>
                    </Button>
                    <Button
                      onClick={() => handleDelete(plan.id)}
                      variant="outline"
                      size="sm"
                      className="px-3 text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                      </svg>
                    </Button>
                  </div>
                </div>
                
                {/* Expanded exercises section */}
                {expandedPlans.has(plan.id) && (
                  <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-800">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                      </svg>
                      Exercise Details
                    </h4>
                    <div className="space-y-3">
                      {plan.exercises && plan.exercises.length > 0 ? (
                        [...Array(plan.days_per_week || 3)].map((_, dIdx) => {
                          const dayNum = dIdx + 1;
                          const dayExercises = plan.exercises.filter(ex => (ex.day || 1) === dayNum);
                          if (dayExercises.length === 0) return null;
                          return (
                            <div key={`day-${dayNum}`} className="mb-4">
                              <h5 className="font-semibold text-gray-900 dark:text-white text-md mb-2">Day {dayNum}</h5>
                              <div className="space-y-3">
                                {dayExercises.map((exercise, index) => (
                                  <div key={index} className="bg-white dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                                    <div className="flex justify-between items-start mb-2">
                                      <h5 className="font-semibold text-gray-900 dark:text-white text-lg">{exercise.name}</h5>
                                      <span className="text-xs bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 px-2 py-1 rounded-full">Exercise {index + 1}</span>
                                    </div>
                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                                      <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                                        <span className="font-medium text-gray-700 dark:text-gray-300">Sets:</span>
                                        <span className="ml-1 text-gray-900 dark:text-white">{exercise.sets || 'N/A'}</span>
                                      </div>
                                      <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                                        <span className="font-medium text-gray-700 dark:text-gray-300">Reps:</span>
                                        <span className="ml-1 text-gray-900 dark:text-white">{exercise.reps || 'N/A'}</span>
                                      </div>
                                      <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                                        <span className="font-medium text-gray-700 dark:text-gray-300">Weight:</span>
                                        <span className="ml-1 text-gray-900 dark:text-white">{exercise.weight || 'N/A'}</span>
                                      </div>
                                      <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                                        <span className="font-medium text-gray-700 dark:text-gray-300">Rest:</span>
                                        <span className="ml-1 text-gray-900 dark:text-white">{exercise.rest_time || 'N/A'}</span>
                                      </div>
                                    </div>
                                    {exercise.instructions && (
                                      <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                                        <p className="text-sm text-blue-800 dark:text-blue-200">
                                          <span className="font-medium">Instructions:</span> {exercise.instructions}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-center py-8">
                          <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                          </svg>
                          <p className="text-gray-500 dark:text-gray-400">No exercises added to this plan yet</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <Modal
          isOpen={showCreateModal}
          onClose={handleCloseModal}
          title="Create Workout Plan"
          size="5xl"
        >
          <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <label className={largeLabelStyles}>Plan Title</label>
                <Input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className={largeInputStyles}
                  placeholder="Enter workout plan title"
                  required
                />
              </div>

              <div>
                <label className={largeLabelStyles}>Duration (weeks)</label>
                <Input
                  type="number"
                  name="duration_weeks"
                  value={formData.duration_weeks}
                  onChange={handleInputChange}
                  className={largeInputStyles}
                  placeholder="Enter duration in weeks"
                  min="1"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <label className={largeLabelStyles}>Select Coach</label>
                <select
                  name="coach_id"
                  value={formData.coach_id}
                  onChange={handleInputChange}
                  className={`${largeInputStyles} w-full border border-gray-300 dark:border-gray-600`}
                  required
                >
                  <option value="">Select a coach...</option>
                  {coaches.map(coach => (
                    <option key={coach.id} value={coach.id}>
                      {coach.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={largeLabelStyles}>Select Client</label>
                <select
                  name="client_id"
                  value={formData.client_id}
                  onChange={handleInputChange}
                  className={`${largeInputStyles} w-full border border-gray-300 dark:border-gray-600`}
                  required
                >
                  <option value="">Select a client...</option>
                  {clients.map(client => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className={largeLabelStyles}>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className={`${largeTextareaStyles} w-full border border-gray-300 dark:border-gray-600 rounded-xl`}
                rows={4}
                placeholder="Enter workout plan description"
                required
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <label className={largeLabelStyles}>Level</label>
                <select
                  name="level"
                  value={formData.level}
                  onChange={handleInputChange}
                  className={`${largeInputStyles} w-full border border-gray-300 dark:border-gray-600 rounded-xl`}
                  required
                >
                  {levels.map(level => (
                    <option key={level} value={level}>
                      {level.charAt(0).toUpperCase() + level.slice(1)}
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
                  className={`${largeInputStyles} w-full border border-gray-300 dark:border-gray-600 rounded-xl`}
                  required
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Exercise Builder */}
            <div className="border-t pt-8">
              <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Add Exercises</h4>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className={largeLabelStyles}>Days per week</label>
                  <select
                    value={formData.days_per_week}
                    onChange={(e) => setFormData(prev => ({ ...prev, days_per_week: parseInt(e.target.value) }))}
                    className={`${largeInputStyles} w-full border border-gray-300 dark:border-gray-600 rounded-xl`}
                  >
                    {[2,3,4,5,6].map(d => <option key={d} value={d}>{d} days</option>)}
                  </select>
                </div>
                <div>
                  <label className={largeLabelStyles}>Assign to day</label>
                  <select
                    value={currentDay}
                    onChange={(e) => setCurrentDay(parseInt(e.target.value))}
                    className={`${largeInputStyles} w-full border border-gray-300 dark:border-gray-600 rounded-xl`}
                  >
                    {Array.from({ length: formData.days_per_week || 3 }, (_, i) => i + 1).map(d => (
                      <option key={d} value={d}>Day {d}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
                <Input
                  type="text"
                  name="name"
                  value={exerciseForm.name}
                  onChange={handleExerciseChange}
                  className={largeInputStyles}
                  placeholder="Exercise name"
                />
                <Input
                  type="number"
                  name="sets"
                  value={exerciseForm.sets}
                  onChange={handleExerciseChange}
                  className={largeInputStyles}
                  placeholder="Sets"
                  min="1"
                />
                <Input
                  type="text"
                  name="reps"
                  value={exerciseForm.reps}
                  onChange={handleExerciseChange}
                  className={largeInputStyles}
                  placeholder="Reps (e.g., 10-12)"
                />
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                <Input
                  type="text"
                  name="weight"
                  value={exerciseForm.weight}
                  onChange={handleExerciseChange}
                  className={largeInputStyles}
                  placeholder="Weight (e.g., 80% 1RM, Bodyweight)"
                />
                <Input
                  type="text"
                  name="rest_time"
                  value={exerciseForm.rest_time}
                  onChange={handleExerciseChange}
                  className={largeInputStyles}
                  placeholder="Rest time (e.g., 60s, 2min)"
                />
              </div>
              
              <div className="mb-4">
                <Input
                  type="text"
                  name="instructions"
                  value={exerciseForm.instructions}
                  onChange={handleExerciseChange}
                  className={largeInputStyles}
                  placeholder="Exercise instructions"
                />
              </div>
              
              <Button
                type="button"
                onClick={addExercise}
                variant="outline"
                className="mb-4"
              >
                Add Exercise
              </Button>

              {/* Added Exercises List grouped by Day */}
              {formData.exercises.length > 0 && (
                <div className="space-y-2">
                  <h5 className="font-medium text-gray-900 dark:text-white">Exercises by Day:</h5>
                  {Array.from({ length: formData.days_per_week || 3 }, (_, i) => i + 1).map((day) => {
                    const dayExercises = formData.exercises.filter(ex => (ex.day || 1) === day);
                    if (dayExercises.length === 0) return null;
                    return (
                      <div key={`create-day-${day}`} className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                        <div className="font-semibold mb-2">Day {day}</div>
                        {dayExercises.map((exercise, idx) => (
                          <div key={`${day}-${idx}`} className="flex items-center justify-between bg-white dark:bg-gray-900 p-3 rounded border border-gray-200 dark:border-gray-600 mb-2">
                            <div className="flex-1">
                              <span className="font-medium">{exercise.name}</span>
                              <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">
                                ({exercise.sets} sets × {exercise.reps} reps, {exercise.weight})
                              </span>
                            </div>
                            <Button
                              type="button"
                              onClick={() => removeExercise(formData.exercises.findIndex(ex => ex === exercise))}
                              variant="outline"
                              size="sm"
                              className="text-red-600 border-red-600 hover:bg-red-50"
                            >
                              Remove
                            </Button>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-4 pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseModal}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-orange-600 hover:bg-orange-700 text-white"
              >
                Create Plan
              </Button>
            </div>
          </form>
          </div>
        </Modal>
      )}

      {/* Edit Modal - Similar structure to Create Modal */}
      {showEditModal && (
        <Modal
          isOpen={showEditModal}
          onClose={handleCloseModal}
          title="Edit Workout Plan"
          size="5xl"
        >
          <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Same form fields as Create Modal */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <label className={largeLabelStyles}>Plan Title</label>
                <Input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className={largeInputStyles}
                  placeholder="Enter workout plan title"
                  required
                />
              </div>

              <div>
                <label className={largeLabelStyles}>Duration (weeks)</label>
                <Input
                  type="number"
                  name="duration_weeks"
                  value={formData.duration_weeks}
                  onChange={handleInputChange}
                  className={largeInputStyles}
                  placeholder="Enter duration in weeks"
                  min="1"
                  required
                />
              </div>
            </div>

            <div>
              <label className={largeLabelStyles}>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className={`${largeTextareaStyles} w-full border border-gray-300 dark:border-gray-600`}
                rows={4}
                placeholder="Enter workout plan description"
                required
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <label className={largeLabelStyles}>Level</label>
                <select
                  name="level"
                  value={formData.level}
                  onChange={handleInputChange}
                  className={`${largeInputStyles} w-full border border-gray-300 dark:border-gray-600`}
                  required
                >
                  {levels.map(level => (
                    <option key={level} value={level}>
                      {level.charAt(0).toUpperCase() + level.slice(1)}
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
                  className={`${largeInputStyles} w-full border border-gray-300 dark:border-gray-600`}
                  required
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Exercise Builder (Edit) */}
            <div className="border-t pt-8">
              <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Manage Exercises</h4>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className={largeLabelStyles}>Days per week</label>
                  <select
                    value={formData.days_per_week}
                    onChange={(e) => setFormData(prev => ({ ...prev, days_per_week: parseInt(e.target.value) }))}
                    className={`${largeInputStyles} w-full border border-gray-300 dark:border-gray-600 rounded-xl`}
                  >
                    {[2,3,4,5,6].map(d => <option key={d} value={d}>{d} days</option>)}
                  </select>
                </div>
                <div>
                  <label className={largeLabelStyles}>Assign to day</label>
                  <select
                    value={currentDay}
                    onChange={(e) => setCurrentDay(parseInt(e.target.value))}
                    className={`${largeInputStyles} w-full border border-gray-300 dark:border-gray-600 rounded-xl`}
                  >
                    {Array.from({ length: formData.days_per_week || 3 }, (_, i) => i + 1).map(d => (
                      <option key={d} value={d}>Day {d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
                <Input
                  type="text"
                  name="name"
                  value={exerciseForm.name}
                  onChange={handleExerciseChange}
                  className={largeInputStyles}
                  placeholder="Exercise name"
                />
                <Input
                  type="number"
                  name="sets"
                  value={exerciseForm.sets}
                  onChange={handleExerciseChange}
                  className={largeInputStyles}
                  placeholder="Sets"
                  min="1"
                />
                <Input
                  type="text"
                  name="reps"
                  value={exerciseForm.reps}
                  onChange={handleExerciseChange}
                  className={largeInputStyles}
                  placeholder="Reps (e.g., 10-12)"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                <Input
                  type="text"
                  name="weight"
                  value={exerciseForm.weight}
                  onChange={handleExerciseChange}
                  className={largeInputStyles}
                  placeholder="Weight (e.g., 80% 1RM, Bodyweight)"
                />
                <Input
                  type="text"
                  name="rest_time"
                  value={exerciseForm.rest_time}
                  onChange={handleExerciseChange}
                  className={largeInputStyles}
                  placeholder="Rest time (e.g., 60s, 2min)"
                />
              </div>

              <div className="mb-4">
                <Input
                  type="text"
                  name="instructions"
                  value={exerciseForm.instructions}
                  onChange={handleExerciseChange}
                  className={largeInputStyles}
                  placeholder="Exercise instructions"
                />
              </div>

              <Button
                type="button"
                onClick={addExercise}
                variant="outline"
                className="mb-4"
              >
                Add Exercise
              </Button>

              {/* Added Exercises List */}
              {formData.exercises.length > 0 && (
                <div className="space-y-2">
                  <h5 className="font-medium text-gray-900 dark:text-white">Exercises by Day</h5>
                  {[...Array(formData.days_per_week || 3)].map((_, dIdx) => {
                    const dayNum = dIdx + 1;
                    const dayExercises = formData.exercises.filter(ex => (ex.day || 1) === dayNum);
                    if (dayExercises.length === 0) return null;
                    return (
                      <div key={`edit-day-${dayNum}`} className="bg-gray-50 dark:bg-gray-800 p-3 rounded-xl">
                        <div className="font-semibold mb-2 text-sm">Day {dayNum}</div>
                        {dayExercises.map((exercise, index) => (
                          <div key={`${dayNum}-${index}`} className="flex items-center justify-between bg-white dark:bg-gray-900 p-3 rounded border border-gray-200 dark:border-gray-600 mb-2">
                            <div className="flex-1">
                              <span className="font-medium">{exercise.name}</span>
                              <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">
                                ({exercise.sets} sets × {exercise.reps} reps, {exercise.weight})
                              </span>
                            </div>
                            <Button
                              type="button"
                              onClick={() => removeExercise(formData.exercises.findIndex(ex => ex === exercise))}
                              variant="outline"
                              size="sm"
                              className="text-red-600 border-red-600 hover:bg-red-50"
                            >
                              Remove
                            </Button>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-4 pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseModal}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-orange-600 hover:bg-orange-700 text-white"
              >
                Update Plan
              </Button>
            </div>
          </form>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default WorkoutPlans;
