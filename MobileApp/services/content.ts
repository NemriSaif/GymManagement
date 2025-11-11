import { apiClient } from './api';

export interface NewsItem {
  id: string;
  title: string;
  content: string;
  summary?: string;
  banner_url?: string;
  published: boolean;
  publish_at?: string;
  published_on?: string;
  is_online?: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  location?: string;
  banner_url?: string;
  max_participants?: number;
  current_participants?: number;
  published: boolean;
  publish_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  coach_id: string;
  start_time: string;
  end_time: string;
  capacity: number;
  banner_url?: string;
  category?: string;
  gender?: string;
  dates?: any;
  created_at: string;
  updated_at: string;
  coach?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T[] | { courses: T[]; total: number; page: number; limit: number; totalPages: number };
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export const newsService = {
  async getAllNews(): Promise<ApiResponse<NewsItem>> {
    try {
      console.log('Fetching news from API...');
      const response = await apiClient.get('/news');
      console.log('News API response:', response);
      const result = (response as any).data as ApiResponse<NewsItem>;
      console.log('Parsed news result:', result);
      return result;
    } catch (error) {
      console.error('Error fetching news:', error);
      // Return empty success response instead of throwing
      return { success: false, data: [] };
    }
  },

  async getNewsById(id: string): Promise<{ success: boolean; data: NewsItem }> {
    try {
      const response = await apiClient.get(`/news/${id}`);
      return (response as any).data as { success: boolean; data: NewsItem };
    } catch (error) {
      console.error('Error fetching news by id:', error);
      throw error;
    }
  },
};

export const eventService = {
  async getAllEvents(): Promise<ApiResponse<Event>> {
    try {
      console.log('Fetching events from API...');
      const response = await apiClient.get('/events');
      console.log('Events API response:', response);
      const result = (response as any).data as ApiResponse<Event>;
      console.log('Parsed events result:', result);
      return result;
    } catch (error) {
      console.error('Error fetching events:', error);
      // Return empty success response instead of throwing
      return { success: false, data: [] };
    }
  },

  async getEventById(id: string): Promise<{ success: boolean; data: Event }> {
    try {
      const response = await apiClient.get(`/events/${id}`);
      return (response as any).data as { success: boolean; data: Event };
    } catch (error) {
      console.error('Error fetching event by id:', error);
      throw error;
    }
  },
};

export const courseService = {
  async getAllCourses(): Promise<ApiResponse<Course>> {
    try {
      console.log('Fetching courses from API...');
      const response = await apiClient.get('/courses');
      console.log('Courses API response:', response);
      const result = (response as any).data as ApiResponse<Course>;
      console.log('Parsed courses result:', result);
      return result;
    } catch (error) {
      console.error('Error fetching courses:', error);
      // Return empty success response instead of throwing
      return { success: false, data: [] };
    }
  },

  async getCourseById(id: string): Promise<{ success: boolean; data: Course }> {
    try {
      const response = await apiClient.get(`/courses/${id}`);
      return (response as any).data as { success: boolean; data: Course };
    } catch (error) {
      console.error('Error fetching course by id:', error);
      throw error;
    }
  },
};
