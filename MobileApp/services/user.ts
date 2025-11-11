import { apiClient, API_BASE_URL } from './api';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  age?: number;
  weight?: number;
  height?: number;
  fitness_goal?: string;
  activity_level?: string;
  medical_conditions?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  avatar?: string;
  created_at?: string;
  updated_at?: string;
}

export interface UserProfileResponse {
  success: boolean;
  data: UserProfile;
  message?: string;
}

export const userService = {
  // Get current user profile
  async getProfile(): Promise<UserProfileResponse> {
    try {
      const response = await apiClient.get('/users/profile');
      console.log('User profile response:', response);
      return (response as any) as UserProfileResponse;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  },

  // Update user profile
  async updateProfile(profileData: Partial<UserProfile>): Promise<UserProfileResponse> {
    try {
      const response = await apiClient.put('/users/profile', profileData);
      console.log('Profile update response:', response);
      return (response as any) as UserProfileResponse;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  },

  // Get profile completion percentage
  async getProfileCompletion(): Promise<{ success: boolean; data: { completion: number; missing_fields: string[] } }> {
    try {
      const response = await apiClient.get('/users/profile/completion');
      return (response as any) as { success: boolean; data: { completion: number; missing_fields: string[] } };
    } catch (error) {
      console.error('Error fetching profile completion:', error);
      throw error;
    }
  },

  // Upload profile picture
  async uploadProfilePicture(imageUri: string): Promise<any> {
    try {
      console.log('🚀 Starting profile picture upload...');
      console.log('📁 Image URI:', imageUri);
      
      const formData = new FormData();
      formData.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'profile_picture.jpg',
      } as any);

      console.log('📤 Sending upload request to:', `${API_BASE_URL}/upload/image`);
      
      const response = await apiClient.postFormData('/upload/image', formData);
      console.log('📥 Upload response received:', response);
      
      return response;
    } catch (error) {
      console.error('❌ Upload failed:', error);
      throw error;
    }
  },

  // Get clients for coach
  async getClients(): Promise<{ success: boolean; data: { id: string; name: string; email: string }[] }> {
    try {
      const response = await apiClient.get('/users/clients');
      return response as { success: boolean; data: { id: string; name: string; email: string }[] };
    } catch (error) {
      console.error('Error fetching clients:', error);
      throw error;
    }
  },
};
