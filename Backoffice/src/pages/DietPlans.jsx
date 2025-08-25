import React, { useState, useEffect } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import toast from 'react-hot-toast';
import { dietPlansAPI, usersAPI } from '../services/api';

const DietPlans = () => {
  const [dietPlans, setDietPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [coaches, setCoaches] = useState([]);
  const [clients, setClients] = useState([]);
  const [expandedPlans, setExpandedPlans] = useState(new Set());

  // Form state for creating/editing
  const [formData, setFormData] = useState({
    meals: [], // structured meals array; will be stringified for backend
    notes: '',
    coach_id: '',
    client_id: '',
    total_calories: 0,
    total_protein: 0,
    total_carbs: 0,
    total_fat: 0,
    goal: 'maintenance'
  });

  const [mealForm, setMealForm] = useState({
    meal_type: 'breakfast',
    title: '',
    protein: '',
    carbs: '',
    fat: ''
  });

  const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];

  const computeCalories = (protein, carbs, fat) => {
    const p = parseFloat(protein) || 0;
    const c = parseFloat(carbs) || 0;
    const f = parseFloat(fat) || 0;
    return Math.round(f * 9 + (p + c) * 4);
  };

  const recomputeTotals = (mealsArr) => {
    const totals = mealsArr.reduce((acc, m) => {
      const p = parseFloat(m.protein) || 0;
      const c = parseFloat(m.carbs) || 0;
      const f = parseFloat(m.fat) || 0;
      const cal = computeCalories(p, c, f);
      acc.total_protein += p;
      acc.total_carbs += c;
      acc.total_fat += f;
      acc.total_calories += cal;
      return acc;
    }, { total_protein: 0, total_carbs: 0, total_fat: 0, total_calories: 0 });
    setFormData(prev => ({ ...prev, ...totals }));
  };

  useEffect(() => {
    fetchDietPlans();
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
        console.log('Coaches:', coachList);
        console.log('Clients:', clientList);
        
        setCoaches(coachList);
        setClients(clientList);
      } else {
        console.error('Unexpected API response structure:', response);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchDietPlans = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
        ...(searchTerm && { search: searchTerm })
      };
      
      const response = await dietPlansAPI.getAll(params);
      setDietPlans(response.data.data || []);
      
      if (response.data.pagination) {
        setTotalPages(response.data.pagination.totalPages);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching diet plans:', error);
      toast.error('Failed to fetch diet plans');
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
    setCurrentPage(1);
  };

  const resetForm = () => {
    setFormData({
      meals: [],
      notes: '',
      coach_id: '',
      client_id: '',
      total_calories: 0,
      total_protein: 0,
      total_carbs: 0,
      total_fat: 0,
      goal: 'maintenance'
    });
    setMealForm({ meal_type: 'breakfast', title: '', protein: '', carbs: '', fat: '' });
  };

  const addMeal = () => {
    if (!mealForm.title) {
      toast.error('Please add a meal title');
      return;
    }
    const newMeal = {
      meal_type: mealForm.meal_type,
      title: mealForm.title,
      protein: parseFloat(mealForm.protein) || 0,
      carbs: parseFloat(mealForm.carbs) || 0,
      fat: parseFloat(mealForm.fat) || 0
    };
    const nextMeals = [...formData.meals, newMeal];
    setFormData(prev => ({ ...prev, meals: nextMeals }));
    recomputeTotals(nextMeals);
    setMealForm({ meal_type: mealForm.meal_type, title: '', protein: '', carbs: '', fat: '' });
  };

  const removeMeal = (index) => {
    const nextMeals = formData.meals.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, meals: nextMeals }));
    recomputeTotals(nextMeals);
  };

  const handleCreate = () => {
    resetForm();
    setShowCreateModal(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      // Persist structured meals as JSON string in the 'meals' text field
      const payload = {
        ...formData,
        meals: JSON.stringify(formData.meals)
      };
      await dietPlansAPI.create(payload);
      toast.success('Diet plan created successfully');
      setShowCreateModal(false);
      fetchDietPlans();
      resetForm();
    } catch (error) {
      toast.error('Failed to create diet plan');
    }
  };

  const handleEdit = (plan) => {
    setEditingPlan(plan);
    let mealsArr = [];
    try {
      mealsArr = typeof plan.meals === 'string' ? JSON.parse(plan.meals) : (Array.isArray(plan.meals) ? plan.meals : []);
    } catch { mealsArr = []; }
    setFormData({
      meals: mealsArr,
      notes: plan.notes || '',
      coach_id: plan.coach_id,
      client_id: plan.client_id,
      total_calories: plan.total_calories || 0,
      total_protein: plan.total_protein || 0,
      total_carbs: plan.total_carbs || 0,
      total_fat: plan.total_fat || 0,
      goal: plan.goal || 'maintenance'
    });
    // ensure totals reflect meals
    recomputeTotals(mealsArr);
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        meals: JSON.stringify(formData.meals)
      };
      await dietPlansAPI.update(editingPlan.id, payload);
      toast.success('Diet plan updated successfully');
      setShowEditModal(false);
      fetchDietPlans();
    } catch (error) {
      toast.error('Failed to update diet plan');
    }
  };

  const handleDelete = async (planId) => {
    if (window.confirm('Are you sure you want to delete this diet plan?')) {
      try {
        await dietPlansAPI.delete(planId);
        toast.success('Diet plan deleted successfully');
        fetchDietPlans();
      } catch (error) {
        toast.error('Failed to delete diet plan');
      }
    }
  };

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const togglePlanExpansion = (planId) => {
    setExpandedPlans(prev => {
      const next = new Set(prev);
      if (next.has(planId)) next.delete(planId); else next.add(planId);
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Diet Plans</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Manage diet plans created by coaches for their clients</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                </svg>
                <span>Create Plan</span>
              </button>
              
              <div className="bg-green-50 dark:bg-green-900/30 px-4 py-2 rounded-lg">
                <span className="text-green-600 dark:text-green-400 font-semibold">{dietPlans.length} Plans</span>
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
                    placeholder="Search diet plans..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  />
                </div>
              </div>
              
              <div className="flex gap-4 items-center">
                <Button
                  onClick={clearFilters}
                  variant="outline"
                  className="whitespace-nowrap"
                  disabled={!searchTerm}
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 gap-6">
          {loading ? (
            <Card>
              <div className="p-12 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
                <p className="text-gray-500 dark:text-gray-400 mt-4">Loading diet plans...</p>
              </div>
            </Card>
          ) : dietPlans.length === 0 ? (
            <Card>
              <div className="p-12 text-center">
                <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
                </svg>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No diet plans found</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-4">Diet plans created by coaches will appear here.</p>
              </div>
            </Card>
          ) : (
            dietPlans.map((plan) => {
              let mealsArr = [];
              try {
                mealsArr = typeof plan.meals === 'string' ? JSON.parse(plan.meals) : (Array.isArray(plan.meals) ? plan.meals : []);
              } catch { mealsArr = []; }
              const totals = mealsArr.reduce((acc, m) => {
                const p = parseFloat(m.protein) || 0;
                const c = parseFloat(m.carbs) || 0;
                const f = parseFloat(m.fat) || 0;
                const cal = Math.round(f * 9 + (p + c) * 4);
                acc.protein += p; acc.carbs += c; acc.fat += f; acc.calories += cal; return acc;
              }, { protein: 0, carbs: 0, fat: 0, calories: 0 });
              return (
              <Card key={plan.id} className="hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Diet Plan</h3>
                      </div>
                      
                      {/* Coach and Client Information */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Created by Coach</h4>
                          <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                              <span className="text-green-600 dark:text-green-400 font-medium text-sm">
                                {plan.coach?.name?.charAt(0) || 'C'}
                              </span>
                            </div>
                            <p className="text-gray-900 dark:text-white font-medium">
                              {plan.coach?.name || 'Unknown Coach'}
                            </p>
                          </div>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Assigned to Client</h4>
                          <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                              <span className="text-blue-600 dark:text-blue-400 font-medium text-sm">
                                {plan.client?.name?.charAt(0) || 'C'}
                              </span>
                            </div>
                            <p className="text-gray-900 dark:text-white font-medium">
                              {plan.client?.name || 'Unknown Client'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Totals always visible */}
                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">{Math.round(totals.calories)} kcal</span>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">{totals.protein}g Protein</span>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">{totals.carbs}g Carbs</span>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">{totals.fat}g Fat</span>
                        </div>
                        {/* Meals only when expanded */}
                        {expandedPlans.has(plan.id) && (
                          <div className="space-y-3">
                            {['breakfast','lunch','dinner','snack'].map(type => {
                              const group = mealsArr.filter(m => m.meal_type === type);
                              if (group.length === 0) return null;
                              return (
                                <div key={`${plan.id}-${type}`} className="bg-gray-50 dark:bg-gray-800 rounded-md p-3">
                                  <div className="text-sm font-semibold capitalize mb-2">{type}</div>
                                  <div className="space-y-2">
                                    {group.map((meal, idx) => (
                                      <div key={`${type}-${idx}`} className="flex items-center justify-between text-sm bg-white dark:bg-gray-900 p-2 rounded border border-gray-200 dark:border-gray-700">
                                        <span className="font-medium">{meal.title}</span>
                                        <span className="text-gray-600 dark:text-gray-400">
                                          {meal.protein}g P, {meal.carbs}g C, {meal.fat}g F ({Math.round((meal.fat||0)*9 + ((meal.protein||0)+(meal.carbs||0))*4)} kcal)
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        {plan.notes && (
                          <div>
                            <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Notes</h4>
                            <p className="text-gray-700 dark:text-gray-300 text-sm bg-gray-50 dark:bg-gray-800 p-3 rounded-md">
                              {plan.notes}
                            </p>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400 mt-4">
                        <span className="flex items-center">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                          </svg>
                          Created {formatDate(plan.created_at)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        onClick={() => togglePlanExpansion(plan.id)}
                        variant="outline"
                        size="sm"
                      >
                        {expandedPlans.has(plan.id) ? 'Hide Meals' : 'View Meals'}
                      </Button>
                      <Button
                        onClick={() => handleEdit(plan)}
                        variant="outline"
                        size="sm"
                      >
                        Edit
                      </Button>
                      <Button
                        onClick={() => handleDelete(plan.id)}
                        variant="outline"
                        size="sm"
                        className="text-red-600 border-red-300 hover:bg-red-50"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            );
            })
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-8">
            <div className="text-sm text-gray-700 dark:text-gray-300">
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex space-x-2">
              <Button
                onClick={prevPage}
                disabled={currentPage === 1}
                variant="outline"
              >
                Previous
              </Button>
              <Button
                onClick={nextPage}
                disabled={currentPage === totalPages}
                variant="outline"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Create Diet Plan"
          size="5xl"
        >
          <div className="p-6">
          <form onSubmit={handleCreateSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Select Coach
                </label>
                <select
                  value={formData.coach_id}
                  onChange={(e) => setFormData({...formData, coach_id: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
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
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Select Client
                </label>
                <select
                  value={formData.client_id}
                  onChange={(e) => setFormData({...formData, client_id: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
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
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Goal
              </label>
              <select
                value={formData.goal}
                onChange={(e) => setFormData({...formData, goal: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="weight_loss">Weight Loss</option>
                <option value="weight_gain">Weight Gain</option>
                <option value="maintenance">Maintenance</option>
                <option value="muscle_gain">Muscle Gain</option>
              </select>
            </div>

            {/* Auto totals summary (read-only) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 dark:bg-gray-800 rounded p-3 text-sm">
                <div className="text-gray-500 dark:text-gray-400">Calories</div>
                <div className="font-semibold text-gray-900 dark:text-white">{Math.round(formData.total_calories)} kcal</div>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/30 rounded p-3 text-sm">
                <div className="text-blue-700 dark:text-blue-300">Protein</div>
                <div className="font-semibold text-blue-900 dark:text-blue-200">{formData.total_protein} g</div>
              </div>
              <div className="bg-yellow-50 dark:bg-yellow-900/30 rounded p-3 text-sm">
                <div className="text-yellow-700 dark:text-yellow-300">Carbs</div>
                <div className="font-semibold text-yellow-900 dark:text-yellow-200">{formData.total_carbs} g</div>
              </div>
              <div className="bg-red-50 dark:bg-red-900/30 rounded p-3 text-sm">
                <div className="text-red-700 dark:text-red-300">Fat</div>
                <div className="font-semibold text-red-900 dark:text-red-200">{formData.total_fat} g</div>
              </div>
            </div>

            {/* Meal Builder */}
            <div className="border-t pt-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Add Meals</h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Meal Type</label>
                  <select
                    value={mealForm.meal_type}
                    onChange={(e)=>setMealForm({...mealForm, meal_type:e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    {mealTypes.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
                  </select>
                </div>
                <Input
                  type="text"
                  value={mealForm.title}
                  onChange={(e)=>setMealForm({...mealForm, title:e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="Meal title (e.g., Oatmeal)"
                />
                <Input type="number" step="0.1" value={mealForm.protein} onChange={(e)=>setMealForm({...mealForm, protein:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="Protein (g)" />
                <Input type="number" step="0.1" value={mealForm.carbs} onChange={(e)=>setMealForm({...mealForm, carbs:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="Carbs (g)" />
                <Input type="number" step="0.1" value={mealForm.fat} onChange={(e)=>setMealForm({...mealForm, fat:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="Fat (g)" />
              </div>
              <Button type="button" variant="outline" onClick={addMeal} className="mb-4">Add Meal</Button>

              {formData.meals.length > 0 && (
                <div className="space-y-3">
                  {/* Group meals by type for readability */}
                  {mealTypes.map(type => {
                    const group = formData.meals.filter(m => m.meal_type === type);
                    if (group.length === 0) return null;
                    return (
                      <div key={type} className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                        <div className="font-semibold mb-2 capitalize">{type}</div>
                        {group.map((meal, idx) => (
                          <div key={`${type}-${idx}`} className="flex items-center justify-between bg-white dark:bg-gray-900 p-3 rounded border border-gray-200 dark:border-gray-600 mb-2">
                            <div className="flex-1">
                              <span className="font-medium">{meal.title}</span>
                              <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">
                                {meal.protein}g P, {meal.carbs}g C, {meal.fat}g F ({computeCalories(meal.protein, meal.carbs, meal.fat)} kcal)
                              </span>
                            </div>
                            <Button type="button" variant="outline" size="sm" className="text-red-600 border-red-600 hover:bg-red-50" onClick={()=>removeMeal(formData.meals.findIndex(m => m===meal))}>Remove</Button>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Additional Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="Any additional instructions, allergies, or preferences"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                rows="2"
              />
            </div>
            
            <div className="flex justify-end space-x-3 pt-6">
              <Button
                type="button"
                onClick={() => setShowCreateModal(false)}
                variant="outline"
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-green-600 hover:bg-green-700">
                Create Diet Plan
              </Button>
            </div>
          </form>
          </div>
        </Modal>
      )}

      {/* Edit Modal */}
      {showEditModal && editingPlan && (
        <Modal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          title="Edit Diet Plan"
          size="5xl"
        >
          <div className="p-6">
          <form onSubmit={handleEditSubmit} className="space-y-8">
            {/* Edit meal builder to match create */}
            <div className="border-t pt-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Add Meals</h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Meal Type</label>
                  <select
                    value={mealForm.meal_type}
                    onChange={(e)=>setMealForm({...mealForm, meal_type:e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    {mealTypes.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
                  </select>
                </div>
                <Input type="text" value={mealForm.title} onChange={(e)=>setMealForm({...mealForm, title:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="Meal title (e.g., Oatmeal)" />
                <Input type="number" step="0.1" value={mealForm.protein} onChange={(e)=>setMealForm({...mealForm, protein:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="Protein (g)" />
                <Input type="number" step="0.1" value={mealForm.carbs} onChange={(e)=>setMealForm({...mealForm, carbs:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="Carbs (g)" />
                <Input type="number" step="0.1" value={mealForm.fat} onChange={(e)=>setMealForm({...mealForm, fat:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="Fat (g)" />
              </div>
              <Button type="button" variant="outline" onClick={addMeal} className="mb-4">Add Meal</Button>
            </div>
            
            {/* Meals list (edit) */}
            <div className="border-t pt-6">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Meals</h4>
              {formData.meals.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400">No meals added.</p>
              ) : (
                mealTypes.map(type => {
                  const group = formData.meals.filter(m => m.meal_type === type);
                  if (group.length === 0) return null;
                  return (
                    <div key={`edit-${type}`} className="bg-gray-50 dark:bg-gray-800 p-3 rounded mb-3">
                      <div className="font-semibold mb-2 capitalize">{type}</div>
                      {group.map((meal, idx) => (
                        <div key={`${type}-${idx}`} className="flex items-center justify-between bg-white dark:bg-gray-900 p-3 rounded border border-gray-200 dark:border-gray-600 mb-2">
                          <div className="flex-1">
                            <span className="font-medium">{meal.title}</span>
                            <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">
                              {meal.protein}g P, {meal.carbs}g C, {meal.fat}g F ({computeCalories(meal.protein, meal.carbs, meal.fat)} kcal)
                            </span>
                          </div>
                          <Button type="button" variant="outline" size="sm" className="text-red-600 border-red-600 hover:bg-red-50" onClick={()=>removeMeal(formData.meals.findIndex(m => m===meal))}>Remove</Button>
                        </div>
                      ))}
                    </div>
                  );
                })
              )}
            </div>
            
            <div className="flex justify-end space-x-3 pt-6">
              <Button
                type="button"
                onClick={() => setShowEditModal(false)}
                variant="outline"
              >
                Cancel
              </Button>
              <Button type="submit">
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

export default DietPlans;
