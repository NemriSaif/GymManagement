import { apiClient } from './api';

export interface WorkoutPlan {
  id: string;
  title: string;
  description: string;
  exercises: any[];
  duration_weeks: number;
  level: 'beginner' | 'intermediate' | 'advanced';
  category: string;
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

export interface WorkoutPlansResponse {
  success: boolean;
  data: WorkoutPlan[];
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export const workoutService = {
  // Get assigned workout plans for client
  async getAssignedPlans(): Promise<WorkoutPlansResponse> {
    try {
      const response = await apiClient.get('/workout-plans/assigned');
      console.log('Raw workout plans response:', response);
      
      // Handle different response formats
      const responseData = response as any;
      if (responseData.data) {
        // If response has success property
        if (responseData.data.success !== undefined) {
          return responseData.data as WorkoutPlansResponse;
        }
        // If response.data is directly an array
        if (Array.isArray(responseData.data)) {
          return {
            success: true,
            data: responseData.data as WorkoutPlan[]
          };
        }
        // If response.data has a data property that's an array
        if (responseData.data.data && Array.isArray(responseData.data.data)) {
          return responseData.data as WorkoutPlansResponse;
        }
      }
      
      // If response is directly an array
      if (Array.isArray(responseData)) {
        return {
          success: true,
          data: responseData as WorkoutPlan[]
        };
      }
      
      // Default fallback
      return {
        success: false,
        data: []
      };
    } catch (error) {
      console.error('Error fetching assigned workout plans:', error);
      throw error;
    }
  },

  // Get all workout plans (admin view) - useful for featured workouts
  async getAllPlans(params: {
    page?: number;
    limit?: number;
    search?: string;
  } = {}): Promise<WorkoutPlansResponse> {
    try {
      const queryParams = new URLSearchParams();
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.search) queryParams.append('search', params.search);

      const response = await apiClient.get(`/workout-plans/admin?${queryParams}`);
      return (response as any).data as WorkoutPlansResponse;
    } catch (error) {
      console.error('Error fetching all workout plans:', error);
      throw error;
    }
  },

  // Get coach's own workout plans
  async getMyPlans(): Promise<WorkoutPlansResponse> {
    try {
      const response = await apiClient.get('/workout-plans/my');
      console.log('Raw my workout plans response:', response);
      
      // Handle different response formats
      const responseData = response as any;
      if (responseData.data) {
        // If response has success property
        if (responseData.data.success !== undefined) {
          return responseData.data as WorkoutPlansResponse;
        }
        // If response.data is directly an array
        if (Array.isArray(responseData.data)) {
          return {
            success: true,
            data: responseData.data as WorkoutPlan[]
          };
        }
      }
      
      // Default fallback
      return {
        success: false,
        data: []
      };
    } catch (error) {
      console.error('Error fetching my workout plans:', error);
      throw error;
    }
  },

  // Get workout plans by level
  async getPlansByLevel(level: string): Promise<WorkoutPlan[]> {
    try {
      const response = await this.getAllPlans({ limit: 50 });
      if (response.success) {
        return response.data.filter(plan => 
          plan.level.toLowerCase() === level.toLowerCase()
        );
      }
      return [];
    } catch (error) {
      console.error('Error filtering workout plans by level:', error);
      return [];
    }
  },

  // Get featured workouts (can be recent or popular ones)
  async getFeaturedWorkouts(): Promise<WorkoutPlan[]> {
    try {
      const response = await this.getAllPlans({ limit: 10 });
      if (response.success) {
        return response.data.slice(0, 5); // Return first 5 as featured
      }
      return [];
    } catch (error) {
      console.error('Error fetching featured workouts:', error);
      return [];
    }
  },

  // Get single workout plan details
  async getPlanDetails(planId: string): Promise<{ success: boolean; data: WorkoutPlan }> {
    try {
      const response = await apiClient.get(`/workout-plans/${planId}`);
      return response as { success: boolean; data: WorkoutPlan };
    } catch (error) {
      console.error('Error fetching workout plan details:', error);
      throw error;
    }
  },

  // Create new workout plan (coach only)
  async createPlan(planData: {
    title: string;
    description: string;
    level: string;
    category: string;
    duration_weeks: number;
    days_per_week: number;
    exercises: any[];
    coach_id?: string;
    client_id?: string;
    created_by: string;
  }): Promise<{ success: boolean; data: WorkoutPlan }> {
    try {
      const response = await apiClient.post('/workout-plans', planData);
      return response as { success: boolean; data: WorkoutPlan };
    } catch (error) {
      console.error('Error creating workout plan:', error);
      throw error;
    }
  },
};
