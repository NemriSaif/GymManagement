import { apiClient, API_ENDPOINTS } from './api';

export interface Booking {
  id: string;
  user_id: string;
  course_id: string;
  course_instance_id?: string;
  booking_date: string;
  status: 'confirmed' | 'cancelled' | 'pending';
  reminder_sent: boolean;
  course?: {
    id: string;
    title: string;
    start_date: string;
    end_date: string;
    start_time: string;
    end_time: string;
    banner_url?: string;
    coach?: {
      id: string;
      name: string;
    };
  };
  created_at: string;
  updated_at: string;
}

export interface BookingResponse {
  success: boolean;
  message: string;
  data: Booking;
}

export interface BookingsListResponse {
  success: boolean;
  message: string;
  data: {
    bookings: Booking[];
    pagination?: {
      currentPage: number;
      totalPages: number;
      totalItems: number;
      itemsPerPage: number;
    };
  };
}

class BookingsService {
  async createBooking(courseId: string): Promise<BookingResponse> {
    try {
      const response = await apiClient.post<BookingResponse>(
        API_ENDPOINTS.BOOKINGS.CREATE(courseId)
      );
      return response;
    } catch (error) {
      console.error('Create booking failed:', error);
      throw error;
    }
  }

  async cancelBooking(bookingId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.post<{ success: boolean; message: string }>(
        API_ENDPOINTS.BOOKINGS.CANCEL(bookingId)
      );
      return response;
    } catch (error) {
      console.error('Cancel booking failed:', error);
      throw error;
    }
  }

  async getMyBookings(): Promise<BookingsListResponse> {
    try {
      const response = await apiClient.get<BookingsListResponse>(
        API_ENDPOINTS.BOOKINGS.MY_BOOKINGS
      );
      return response;
    } catch (error) {
      console.error('Get my bookings failed:', error);
      throw error;
    }
  }

  async createInstanceBooking(instanceId: string): Promise<BookingResponse> {
    try {
      const response = await apiClient.post<BookingResponse>(
        API_ENDPOINTS.BOOKINGS.INSTANCE(instanceId)
      );
      return response;
    } catch (error) {
      console.error('Create instance booking failed:', error);
      throw error;
    }
  }

  // Get upcoming bookings only
  async getUpcomingBookings(): Promise<Booking[]> {
    try {
      const response = await this.getMyBookings();
      const now = new Date();
      
      return response.data.bookings.filter(booking => {
        if (booking.status === 'cancelled') return false;
        
        const bookingDate = new Date(booking.course?.start_date || booking.booking_date);
        return bookingDate >= now;
      });
    } catch (error) {
      console.error('Get upcoming bookings failed:', error);
      throw error;
    }
  }

  // Get past bookings only
  async getPastBookings(): Promise<Booking[]> {
    try {
      const response = await this.getMyBookings();
      const now = new Date();
      
      return response.data.bookings.filter(booking => {
        const bookingDate = new Date(booking.course?.start_date || booking.booking_date);
        return bookingDate < now;
      });
    } catch (error) {
      console.error('Get past bookings failed:', error);
      throw error;
    }
  }

  // Check if user can cancel a booking (e.g., not too close to start time)
  canCancelBooking(booking: Booking): boolean {
    const now = new Date();
    const startDate = new Date(booking.course?.start_date || booking.booking_date);
    
    // Can't cancel if already cancelled or course has started
    if (booking.status === 'cancelled' || startDate <= now) {
      return false;
    }
    
    // Can't cancel if less than 2 hours before start (configurable)
    const hoursUntilStart = (startDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    return hoursUntilStart >= 2;
  }
}

export const bookingsService = new BookingsService();
