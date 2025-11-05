import { API_CONFIG } from "@/api/config";

export interface TimeSlot {
  startDate: string;
  endDate: string;
}

export interface AvailableDay {
  date: string;
  dayOfWeek: string;
  slots: TimeSlot[];
}

export interface GetAvailableSlotsResponse {
  data: AvailableDay[];
  error: boolean;
  message: string;
}

export interface CreateBookingRequest {
  eventId: string;
  telegramId: number;
  summary: string;
  userEmail: string;
  guestEmail: string[];
  startDateTime: string;
  endDateTime: string;
  comment?: string;
}

export interface CreateBookingResponse {
  data?: string;
  error: boolean;
  message: string;
}

export interface UpdateBookingRequest {
  telegramId: number;
  eventId: string;
  summary: string;
  comment?: string;
  startDateTime: string;
  endDateTime: string;
  userEmail: string;
  guestEmail: string[];
}

export interface UpdateBookingResponse {
  error: boolean;
  message: string;
  data: Booking;
}

export interface Booking {
  id: string;
  type: string;
  eventId: string | null;
  eventName: string;
  price: number;
  durationMinutes: number;
  telegramId: number;
  userEmail: string;
  summary: string;
  guestEmail: string;
  startDateTime: string;
  endDateTime: string;
  googleMeetLink: string;
  comment: string;
  googleEventId: string;
}

export interface GetAllBookingsResponse {
  data: Booking[];
  error: boolean;
  message: string;
}

export interface GetBookingByIdResponse {
  data: Booking | null;
  error: boolean;
  message: string;
}

export const bookingApi = {
  async getAvailableSlots(
    eventId: string,
    accountIdBookingUser: string
  ): Promise<GetAvailableSlotsResponse> {
    const response = await fetch(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.BOOKING_AVAILABLE_SLOTS}?eventId=${eventId}&accountIdBookingUser=${accountIdBookingUser}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  },

  async createBooking(
    bookingData: CreateBookingRequest
  ): Promise<CreateBookingResponse> {
    const response = await fetch(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.BOOKING_CREATE}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(bookingData),
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  },

  async getAllBookings(telegramId: number): Promise<GetAllBookingsResponse> {
    const response = await fetch(
      `${API_CONFIG.BASE_URL}/api/booking/all?telegramId=${telegramId}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  },

  async getBookingById(id: string): Promise<GetBookingByIdResponse> {
    const response = await fetch(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.BOOKING_GET_BY_ID}/${id}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  },

  async updateBooking(
    bookingId: string,
    bookingData: UpdateBookingRequest
  ): Promise<UpdateBookingResponse> {
    const response = await fetch(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.BOOKING_UPDATE}/${bookingId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(bookingData),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return {
        error: true,
        message: result.message || `HTTP error! status: ${response.status}`,
        data: null as any,
      };
    }

    return result;
  },
};
