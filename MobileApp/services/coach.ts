import { apiClient, API_ENDPOINTS } from './api';

export interface Coach {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone_number?: string;
  gender?: string;
  birth_date?: string;
  is_blocked: boolean;
  last_connexion?: string;
  created_at: string;
  updated_at: string;
  // Note: Additional profile fields (bio, specialization, etc.) need to be added to backend
}

export interface CoachRequest {
  id: string;
  client_id: string;
  coach_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  requested_on: string;
  created_at: string;
  updated_at: string;
  client?: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  coach?: Coach;
}

export interface CoachReview {
  id: string;
  client_id: string;
  coach_id: string;
  rating: number;
  comment?: string;
  created_at: string;
  client?: {
    id: string;
    name: string;
  };
}

export interface CoachResponse {
  success: boolean;
  data: Coach;
  message?: string;
}

export interface CoachesListResponse {
  success: boolean;
  data: Coach[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  message?: string;
}

export interface CoachRequestsResponse {
  success: boolean;
  data: CoachRequest[];
  message?: string;
}

export interface CoachRequestResponse {
  success: boolean;
  data: CoachRequest;
  message?: string;
}

export const coachService = {
  // Get all available coaches
  async getAllCoaches(page: number = 1, limit: number = 20, filters?: {
    specialization?: string;
    minRating?: number;
    maxRate?: number;
    available?: boolean;
  }): Promise<CoachesListResponse> {
    try {
      console.log('Fetching coaches with filters:', filters);

      let url = `/coaches/all?page=${page}&limit=${limit}`;

      if (filters) {
        const params = new URLSearchParams();
        if (filters.specialization) params.append('specialization', filters.specialization);
        if (filters.minRating) params.append('minRating', filters.minRating.toString());
        if (filters.maxRate) params.append('maxRate', filters.maxRate.toString());
        if (filters.available !== undefined) params.append('available', filters.available.toString());

        if (params.toString()) {
          url += `&${params.toString()}`;
        }
      }

      const response = await apiClient.get(url);
      console.log('Coaches response:', response);

      // Handle different response formats
      const responseData = response as any;
      if (responseData.data) {
        if (Array.isArray(responseData.data)) {
          return {
            success: true,
            data: responseData.data as Coach[]
          };
        }
        if (responseData.data.coaches && Array.isArray(responseData.data.coaches)) {
          return responseData.data as CoachesListResponse;
        }
      }

      if (Array.isArray(responseData)) {
        return {
          success: true,
          data: responseData as Coach[]
        };
      }

      return {
        success: false,
        data: [],
        message: 'Invalid response format'
      };
    } catch (error) {
      console.error('Error fetching coaches:', error);
      return {
        success: false,
        data: [],
        message: 'Failed to fetch coaches'
      };
    }
  },

  // Get coach's pending requests (for coaches)
  async getCoachRequests(): Promise<CoachRequestsResponse> {
    try {
      console.log('Fetching coach requests...');
      const response = await apiClient.get(API_ENDPOINTS.COACHES.REQUESTS);
      console.log('Coach requests response:', response);

      // Handle different response formats
      const responseData = response as any;
      if (responseData.data) {
        if (Array.isArray(responseData.data)) {
          // Log the first client object to debug
          if (responseData.data.length > 0) {
            console.log('First request client data:', JSON.stringify(responseData.data[0].client, null, 2));
          }
          return {
            success: true,
            data: responseData.data as CoachRequest[]
          };
        }
      }

      if (Array.isArray(responseData)) {
        return {
          success: true,
          data: responseData as CoachRequest[]
        };
      }

      return {
        success: false,
        data: [],
        message: 'Invalid response format'
      };
    } catch (error) {
      console.error('Error fetching coach requests:', error);
      return {
        success: false,
        data: [],
        message: 'Failed to fetch requests'
      };
    }
  },

  // Send hiring request to coach
  async sendHiringRequest(coachId: string): Promise<CoachRequestResponse> {
    try {
      console.log('Sending hiring request to coach:', coachId);
      const response = await apiClient.post(API_ENDPOINTS.COACHES.HIRE(coachId));
      console.log('Hiring request response:', response);
      return response as CoachRequestResponse;
    } catch (error) {
      console.error('Error sending hiring request:', error);
      throw error;
    }
  },

  // Get my hiring requests (for clients) - Note: Backend doesn't have this endpoint yet
  // This would need to be added to backend as GET /api/coaches/requests/my
  async getMyRequests(): Promise<CoachRequestsResponse> {
    try {
      console.log('Fetching my hiring requests...');
      console.log('API endpoint:', API_ENDPOINTS.COACHES.MY_REQUESTS);
      const response = await apiClient.get(API_ENDPOINTS.COACHES.MY_REQUESTS);
      console.log('My requests response:', response);

      // Handle different response formats
      const responseData = response as any;
      if (responseData.data) {
        if (Array.isArray(responseData.data)) {
          return {
            success: true,
            data: responseData.data as CoachRequest[]
          };
        }
      }

      if (Array.isArray(responseData)) {
        return {
          success: true,
          data: responseData as CoachRequest[]
        };
      }

      return {
        success: false,
        data: [],
        message: 'Invalid response format'
      };
    } catch (error) {
      console.error('Error fetching my requests:', error);
      return {
        success: false,
        data: [],
        message: 'Failed to fetch requests'
      };
    }
  },

  // Get received requests (for coaches)
  async getReceivedRequests(): Promise<CoachRequestsResponse> {
    try {
      console.log('Fetching received hiring requests...');
      const response = await apiClient.get('/coach-requests/received');
      console.log('Received requests response:', response);

      // Handle different response formats
      const responseData = response as any;
      if (responseData.data) {
        if (Array.isArray(responseData.data)) {
          return {
            success: true,
            data: responseData.data as CoachRequest[]
          };
        }
      }

      if (Array.isArray(responseData)) {
        return {
          success: true,
          data: responseData as CoachRequest[]
        };
      }

      return {
        success: false,
        data: [],
        message: 'Invalid response format'
      };
    } catch (error) {
      console.error('Error fetching received requests:', error);
      return {
        success: false,
        data: [],
        message: 'Failed to fetch requests'
      };
    }
  },

  // Respond to hiring request (approve/reject)
  async respondToRequest(requestId: string, status: 'accepted' | 'rejected'): Promise<CoachRequestResponse> {
    try {
      console.log('Responding to hiring request:', requestId, status);
      const response = await apiClient.post(API_ENDPOINTS.COACHES.RESPOND_REQUEST(requestId), {
        action: status
      });
      console.log('Request response:', response);
      return response as CoachRequestResponse;
    } catch (error) {
      console.error('Error responding to request:', error);
      throw error;
    }
  },

  // Cancel hiring request - Note: Backend doesn't support cancelling requests yet
  // async cancelRequest(requestId: string): Promise<CoachRequestResponse> {
  //   try {
  //     console.log('Cancelling hiring request:', requestId);
  //     const response = await apiClient.post(`/coach-requests/${requestId}/cancel`);
  //     console.log('Cancel request response:', response);
  //     return response as CoachRequestResponse;
  //   } catch (error) {
  //     console.error('Error cancelling request:', error);
  //     throw error;
  //   }
  // },

  // Get coach reviews - Note: Backend doesn't have reviews endpoint yet
  // async getCoachReviews(coachId: string): Promise<{ success: boolean; data: CoachReview[]; message?: string }> {
  //   try {
  //     console.log('Fetching coach reviews:', coachId);
  //     const response = await apiClient.get(`/coaches/${coachId}/reviews`);
  //     console.log('Coach reviews response:', response);

  //     // Handle different response formats
  //     const responseData = response as any;
  //     if (responseData.data) {
  //       if (Array.isArray(responseData.data)) {
  //         return {
  //           success: true,
  //           data: responseData.data as CoachReview[]
  //         };
  //       }
  //     }

  //     if (Array.isArray(responseData)) {
  //       return {
  //         success: true,
  //         data: responseData as CoachReview[]
  //       };
  //     }

  //     return {
  //       success: false,
  //       data: [],
  //       message: 'Invalid response format'
  //     };
  //   } catch (error) {
  //     console.error('Error fetching coach reviews:', error);
  //     return {
  //       success: false,
  //       data: [],
  //       message: 'Failed to fetch reviews'
  //     };
  //   }
  // }
};