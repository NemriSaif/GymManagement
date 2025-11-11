import { apiClient, TokenManager } from './api';
import { AuthResponse, LoginRequest, User } from '../types/auth';

class AuthService {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
      
      if (response.success && response.token) {
        await TokenManager.setToken(response.token);
      }
      
      return response;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout API call failed:', error);
    } finally {
      await TokenManager.clearToken();
    }
  }

  async getProfile(): Promise<{ success: boolean; data: { user: User } }> {
    try {
      const response = await apiClient.get<{ success: boolean; data: { user: User } }>('/auth/profile');
      return response;
    } catch (error) {
      console.error('Get profile failed:', error);
      throw error;
    }
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await TokenManager.getToken();
    if (!token) return false;

    try {
      await this.getProfile();
      return true;
    } catch (error) {
      await TokenManager.clearToken();
      return false;
    }
  }

  async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.post<{ success: boolean; message: string }>('/auth/forgot-password', { email });
      return response;
    } catch (error) {
      console.error('Forgot password failed:', error);
      throw error;
    }
  }

  async verifyResetCode(email: string, code: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.post<{ success: boolean; message: string }>('/auth/verify-reset-code', { email, code });
      return response;
    } catch (error) {
      console.error('Verify reset code failed:', error);
      throw error;
    }
  }

  async resetPassword(email: string, code: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.post<{ success: boolean; message: string }>('/auth/reset-password', { 
        email, 
        code, 
        newPassword 
      });
      return response;
    } catch (error) {
      console.error('Reset password failed:', error);
      throw error;
    }
  }
}

export const authService = new AuthService();