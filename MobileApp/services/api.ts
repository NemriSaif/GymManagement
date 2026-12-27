import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthResponse, LoginRequest, User } from '../types/auth';
import { Platform } from 'react-native';

// For web development, use localhost. For mobile (iOS/Android), use the IP address
const isWeb = Platform.OS === 'web';
export const SERVER_URL = isWeb
  ? 'http://localhost:3001'
  : 'http://192.168.1.184:3001';
export const API_BASE_URL = `${SERVER_URL}/api`;
const TOKEN_KEY = 'auth_token';

console.log(`🔧 API Configuration - Platform: ${Platform.OS}, isWeb: ${isWeb}, API_BASE_URL: ${API_BASE_URL}`);

// Token Manager
export const TokenManager = {
  async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem(TOKEN_KEY);
  },

  async setToken(token: string): Promise<void> {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  },

  async clearToken(): Promise<void> {
    await AsyncStorage.removeItem(TOKEN_KEY);
  },
};

// API Client
class APIClient {
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = await TokenManager.getToken();
    
    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };

    try {
      const fullUrl = `${API_BASE_URL}${endpoint}`;
      console.log(`📡 API Request: ${options.method || 'GET'} ${fullUrl}`);
      console.log(`📍 Platform: ${isWeb ? 'Web' : 'Mobile'}, Base URL: ${API_BASE_URL}`);
      
      const response = await fetch(fullUrl, config);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API Request failed: ${response.status} ${response.statusText} - ${errorText || 'No error details'}`);
      }

      return response.json();
    } catch (error) {
      console.error(`API Request to ${endpoint} failed:`, error);
      throw error;
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.makeRequest<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async postFormData<T>(endpoint: string, formData: FormData): Promise<T> {
    const token = await TokenManager.getToken();

    const config: RequestInit = {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        // Don't set Content-Type - let fetch set it automatically for FormData
      },
      body: formData,
    };

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API Request failed: ${response.status} ${response.statusText} - ${errorText || 'No error details'}`);
      }

      return response.json();
    } catch (error) {
      console.error(`API Request to ${endpoint} failed:`, error);
      throw error;
    }
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.makeRequest<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new APIClient();

// API Endpoints
export const API_ENDPOINTS = {
  // Auth endpoints
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  REFRESH: '/auth/refresh',
  PROFILE: '/auth/profile',
  
  // Courses endpoints
  COURSES: {
    LIST: '/courses',
    DETAILS: (id: string) => `/courses/${id}`,
    CATEGORIES: '/courses/categories',
    GENDERS: '/courses/genders',
    BY_COACH: (coachId: string) => `/courses/coach/${coachId}`,
    MY_COURSES: (coachId: string) => `/courses/coach/${coachId}`,
    PARTICIPANTS: (id: string) => `/courses/${id}/participants`,
  },
  
  // Bookings endpoints
  BOOKINGS: {
    CREATE: (courseId: string) => `/bookings/${courseId}`,
    CANCEL: (bookingId: string) => `/bookings/${bookingId}/cancel`,
    MY_BOOKINGS: '/bookings/my',
    INSTANCE: (instanceId: string) => `/bookings/instance/${instanceId}`,
    CANCEL_INSTANCE: (instanceId: string) => `/bookings/instance/${instanceId}/cancel`,
    WAITLIST: (courseId: string) => `/bookings/waitlist/${courseId}`,
  },
  
  // Coach endpoints
  COACHES: {
    ALL: '/coaches/all',
    HIRE: (coachId: string) => `/coaches/hire/${coachId}`,
    REQUESTS: '/coaches/requests',
    MY_REQUESTS: '/coaches/requests/my',
    RESPOND_REQUEST: (requestId: string) => `/coaches/requests/${requestId}/respond`,
    REQUEST_STATUS: (coachId: string) => `/coaches/requests/status/${coachId}`,
  },
  
  // Other endpoints
  NEWS: '/news',
  EVENTS: '/events',
  WORKOUT_PLANS: '/workout-plans',
  DIET_PLANS: '/diet-plans',
};
