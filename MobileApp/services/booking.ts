import { apiClient } from './api';

export interface Booking {
  id: string;
  course_id: string;
  user_id: string;
  status: 'confirmed' | 'cancelled' | 'waitlisted';
  created_at: string;
  updated_at: string;
  course?: {
    id: string;
    title: string;
    description: string;
    coach_id: string;
    category: string;
    start_time: string;
    end_time: string;
    capacity: number;
    gender: string;
    banner_url?: string;
    coach?: {
      id: string;
      name: string;
      email?: string;
    };
  };
}

export interface WaitlistEntry {
  id: string;
  course_id: string;
  user_id: string;
  position: number;
  created_at: string;
  course?: {
    id: string;
    title: string;
    description: string;
    coach_id: string;
    category: string;
    start_time: string;
    end_time: string;
    capacity: number;
    gender: string;
    banner_url?: string;
    coach?: {
      id: string;
      name: string;
      email?: string;
    };
  };
}

export interface BookingResponse {
  success: boolean;
  data: Booking;
  message?: string;
}

export interface WaitlistResponse {
  success: boolean;
  data: WaitlistEntry;
  message?: string;
}

export interface BookingsListResponse {
  success: boolean;
  data: Booking[];
  message?: string;
}

export const bookingService = {
  // Create a booking for a course
  async createBooking(courseId: string): Promise<BookingResponse> {
    try {
      console.log('Creating booking for course:', courseId);
      const response = await apiClient.post(`/bookings/${courseId}`);
      console.log('Booking creation response:', response);
      return response as BookingResponse;
    } catch (error) {
      console.error('Error creating booking:', error);
      throw error;
    }
  },

  // Cancel a booking
  async cancelBooking(bookingId: string): Promise<BookingResponse> {
    try {
      console.log('Cancelling booking:', bookingId);
      const response = await apiClient.post(`/bookings/${bookingId}/cancel`);
      console.log('Booking cancellation response:', response);
      return response as BookingResponse;
    } catch (error) {
      console.error('Error cancelling booking:', error);
      throw error;
    }
  },

  // Create a booking for a course instance (recurring course)
  async createInstanceBooking(courseInstanceId: string): Promise<BookingResponse> {
    try {
      console.log('Creating instance booking for course instance:', courseInstanceId);
      const response = await apiClient.post(`/bookings/instance/${courseInstanceId}`);
      console.log('Instance booking creation response:', response);
      return response as BookingResponse;
    } catch (error) {
      console.error('Error creating instance booking:', error);
      throw error;
    }
  },

  // Cancel a course instance booking
  async cancelInstanceBooking(courseInstanceId: string): Promise<BookingResponse> {
    try {
      console.log('Cancelling instance booking for course instance:', courseInstanceId);
      const response = await apiClient.post(`/bookings/instance/${courseInstanceId}/cancel`);
      console.log('Instance booking cancellation response:', response);
      return response as BookingResponse;
    } catch (error) {
      console.error('Error cancelling instance booking:', error);
      throw error;
    }
  },

  // Get my bookings
  async getMyBookings(): Promise<BookingsListResponse> {
    try {
      console.log('Fetching my bookings...');
      const response = await apiClient.get('/bookings/my');
      console.log('My bookings response:', response);

      // Handle different response formats
      const responseData = response as any;
      if (responseData.data) {
        if (responseData.data.success !== undefined) {
          return responseData.data as BookingsListResponse;
        }
        if (Array.isArray(responseData.data)) {
          return {
            success: true,
            data: responseData.data as Booking[]
          };
        }
      }

      if (Array.isArray(responseData)) {
        return {
          success: true,
          data: responseData as Booking[]
        };
      }

      return {
        success: false,
        data: [],
        message: 'Invalid response format'
      };
    } catch (error) {
      console.error('Error fetching my bookings:', error);
      return {
        success: false,
        data: [],
        message: 'Failed to fetch bookings'
      };
    }
  },

  // Join waitlist for a course
  async joinWaitlist(courseId: string): Promise<WaitlistResponse> {
    try {
      console.log('Joining waitlist for course:', courseId);
      const response = await apiClient.post(`/bookings/waitlist/${courseId}`);
      console.log('Waitlist join response:', response);
      return response as WaitlistResponse;
    } catch (error) {
      console.error('Error joining waitlist:', error);
      throw error;
    }
  },

  // Get bookings for a specific course (for coaches)
  async getCourseBookings(courseId: string): Promise<BookingsListResponse> {
    try {
      console.log('Fetching bookings for course:', courseId);
      const response = await apiClient.get(`/bookings/course/${courseId}`);
      console.log('Course bookings response:', response);

      const responseData = response as any;
      if (responseData.data) {
        if (Array.isArray(responseData.data)) {
          return {
            success: true,
            data: responseData.data as Booking[]
          };
        }
      }

      if (Array.isArray(responseData)) {
        return {
          success: true,
          data: responseData as Booking[]
        };
      }

      return {
        success: false,
        data: [],
        message: 'Invalid response format'
      };
    } catch (error) {
      console.error('Error fetching course bookings:', error);
      return {
        success: false,
        data: [],
        message: 'Failed to fetch bookings'
      };
    }
  },

  // Get waitlist for a specific course (for coaches)
  async getCourseWaitlist(courseId: string): Promise<{ success: boolean; data: WaitlistEntry[]; message?: string }> {
    try {
      console.log('Fetching waitlist for course:', courseId);
      const response = await apiClient.get(`/bookings/waitlist/course/${courseId}`);
      console.log('Course waitlist response:', response);

      const responseData = response as any;
      if (responseData.data) {
        if (Array.isArray(responseData.data)) {
          return {
            success: true,
            data: responseData.data as WaitlistEntry[]
          };
        }
      }

      if (Array.isArray(responseData)) {
        return {
          success: true,
          data: responseData as WaitlistEntry[]
        };
      }

      return {
        success: false,
        data: [],
        message: 'Invalid response format'
      };
    } catch (error) {
      console.error('Error fetching course waitlist:', error);
      return {
        success: false,
        data: [],
        message: 'Failed to fetch waitlist'
      };
    }
  },
};

export const waitlistService = {
  // Join waitlist (same as bookingService.joinWaitlist for consistency)
  async joinWaitlist(courseId: string): Promise<WaitlistResponse> {
    return bookingService.joinWaitlist(courseId);
  },
};
