import { apiClient } from './api';

export interface DietPlan {
  id: string;
  meals: string;
  notes?: string;
  total_calories?: number;
  total_protein?: number;
  total_carbs?: number;
  total_fat?: number;
  coach?: {
    id: string;
    name: string;
    email: string;
  };
  client?: {
    id: string;
    name: string;
    email: string;
  };
  created_at: string;
  updated_at: string;
}

export interface DietPlansResponse {
  success: boolean;
  data: DietPlan[];
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export const dietService = {
  // Get assigned diet plans for client
  async getAssignedPlans(): Promise<DietPlansResponse> {
    try {
      const response = await apiClient.get('/diet-plans/assigned');
      return response as DietPlansResponse;
    } catch (error) {
      console.error('Error fetching assigned diet plans:', error);
      throw error;
    }
  },

  // Get coach's own diet plans
  async getMyPlans(): Promise<DietPlansResponse> {
    try {
      const response = await apiClient.get('/diet-plans/my');
      console.log('Raw my diet plans response:', response);
      
      // Handle different response formats
      const responseData = response as any;
      if (responseData.data) {
        if (responseData.data.success !== undefined) {
          return responseData.data as DietPlansResponse;
        }
        if (Array.isArray(responseData.data)) {
          return {
            success: true,
            data: responseData.data as DietPlan[]
          };
        }
      }
      
      return {
        success: false,
        data: []
      };
    } catch (error) {
      console.error('Error fetching my diet plans:', error);
      throw error;
    }
  },

  // Get all diet plans (admin view) - useful for featured plans
  async getAllPlans(params: {
    page?: number;
    limit?: number;
    search?: string;
  } = {}): Promise<DietPlansResponse> {
    try {
      const queryParams = new URLSearchParams();
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.search) queryParams.append('search', params.search);

      const response = await apiClient.get(`/diet-plans/admin/all?${queryParams.toString()}`);
      return response as DietPlansResponse;
    } catch (error) {
      console.error('Error fetching all diet plans:', error);
      throw error;
    }
  },

  // Get single diet plan details
  async getPlanDetails(planId: string): Promise<{ success: boolean; data: DietPlan }> {
    try {
      const response = await apiClient.get(`/diet-plans/${planId}`);
      console.log('Diet plan details response:', response);
      return (response as any) as { success: boolean; data: DietPlan };
    } catch (error) {
      console.error('Error fetching diet plan details:', error);
      throw error;
    }
  },

  // Create new diet plan (coach only)
  async createPlan(planData: {
    client_id: string;
    meals: string;
    notes?: string;
    total_calories?: number;
    total_protein?: number;
    total_carbs?: number;
    total_fat?: number;
  }): Promise<{ success: boolean; data: DietPlan }> {
    try {
      const response = await apiClient.post('/diet-plans', planData);
      return response as { success: boolean; data: DietPlan };
    } catch (error) {
      console.error('Error creating diet plan:', error);
      throw error;
    }
  },

  // Update diet plan (coach only)
  async updatePlan(planId: string, planData: Partial<DietPlan>): Promise<{ success: boolean; data: DietPlan }> {
    try {
      const response = await apiClient.put(`/diet-plans/${planId}`, planData);
      return response as { success: boolean; data: DietPlan };
    } catch (error) {
      console.error('Error updating diet plan:', error);
      throw error;
    }
  },

  // Delete diet plan (coach/admin only)
  async deletePlan(planId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.delete(`/diet-plans/${planId}`);
      return response as { success: boolean; message: string };
    } catch (error) {
      console.error('Error deleting diet plan:', error);
      throw error;
    }
  }
};
