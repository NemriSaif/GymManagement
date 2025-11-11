import { apiClient, API_ENDPOINTS } from './api';

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  coach_id: string;
  coach?: {
    id: string;
    name: string;
    email: string;
  };
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  max_participants: number;
  current_participants: number;
  gender: 'male' | 'female' | 'mixte';
  price: number;
  status: 'scheduled' | 'cancelled' | 'completed';
  created_at: string;
  updated_at: string;
}

export interface CourseFilters {
  page?: number;
  limit?: number;
  category?: string;
  coach_id?: string;
  gender?: string;
  search?: string;
  start_date?: string;
  end_date?: string;
  upcoming_only?: boolean;
}

export interface CoursesResponse {
  success: boolean;
  message: string;
  data: {
    courses: Course[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalItems: number;
      itemsPerPage: number;
    };
  };
}

export interface CourseDetailsResponse {
  success: boolean;
  message: string;
  data: Course;
}

export interface Participant {
  id: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    phone?: string;
  };
  booking_date?: string;
  joined_at?: string;
  created_at: string;
}

export interface CourseParticipantsResponse {
  success: boolean;
  message: string;
  data: {
    course: {
      id: string;
      title: string;
      description: string;
      start_date: string;
      end_date: string;
      start_time: string;
      end_time: string;
      max_participants: number;
      current_participants: number;
      status: string;
    };
    participants: Participant[];
    waitlist: Participant[];
    stats: {
      total_participants: number;
      total_waitlist: number;
      available_spots: number;
    };
  };
}

export interface Category {
  value: string;
  label: string;
}

class CoursesService {
  async getCourses(filters: CourseFilters = {}): Promise<CoursesResponse> {
    try {
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });

      const queryString = params.toString();
      const endpoint = queryString 
        ? `${API_ENDPOINTS.COURSES.LIST}?${queryString}`
        : API_ENDPOINTS.COURSES.LIST;

      const response = await apiClient.get<CoursesResponse>(endpoint);
      return response;
    } catch (error) {
      console.error('Get courses failed:', error);
      throw error;
    }
  }

  async getCourseById(courseId: string): Promise<CourseDetailsResponse> {
    try {
      const response = await apiClient.get<CourseDetailsResponse>(
        API_ENDPOINTS.COURSES.DETAILS(courseId)
      );
      return response;
    } catch (error) {
      console.error('Get course details failed:', error);
      throw error;
    }
  }

  async getCourseParticipants(courseId: string): Promise<CourseParticipantsResponse> {
    try {
      const response = await apiClient.get<CourseParticipantsResponse>(
        API_ENDPOINTS.COURSES.PARTICIPANTS(courseId)
      );
      return response;
    } catch (error) {
      console.error('Get course participants failed:', error);
      throw error;
    }
  }

  async getCategories(): Promise<{ success: boolean; data: Category[] }> {
    try {
      const response = await apiClient.get<{ success: boolean; data: Category[] }>(
        API_ENDPOINTS.COURSES.CATEGORIES
      );
      return response;
    } catch (error) {
      console.error('Get categories failed:', error);
      throw error;
    }
  }

  async getCoursesByCoach(coachId: string, filters: CourseFilters = {}): Promise<CoursesResponse> {
    try {
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });

      const queryString = params.toString();
      const endpoint = queryString 
        ? `${API_ENDPOINTS.COURSES.BY_COACH(coachId)}?${queryString}`
        : API_ENDPOINTS.COURSES.BY_COACH(coachId);

      const response = await apiClient.get<CoursesResponse>(endpoint);
      return response;
    } catch (error) {
      console.error('Get courses by coach failed:', error);
      throw error;
    }
  }

  // Search courses with text query
  async searchCourses(query: string, filters: CourseFilters = {}): Promise<CoursesResponse> {
    const searchFilters = {
      ...filters,
      search: query,
    };
    return this.getCourses(searchFilters);
  }

  // Get featured/popular courses
  async getFeaturedCourses(limit: number = 5): Promise<CoursesResponse> {
    return this.getCourses({
      limit,
      upcoming_only: true,
    });
  }
}

export const coursesService = new CoursesService();
