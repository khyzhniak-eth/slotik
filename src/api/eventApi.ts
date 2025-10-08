import { API_CONFIG } from "@/api/config";

export interface CreateEventRequest {
  name: string;
  startDate: string; // ISO string format
  endDate: string; // ISO string format
  durationMinutes: number;
  receiverPublicKey: string;
  price: number;
  comment: string;
  calendarId: string;
  telegramId: number;
}

export interface Event {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  durationMinutes: number;
  price: number;
  comment: string;
  calendarId: string;
  telegramId: number;
  createdAt: string;
}

export interface CreateEventResponse {
  data: Event | null;
  error: boolean;
  message: string;
}

export interface GetEventsResponse {
  data: Event[];
  error: boolean;
  message: string;
}

export interface DeleteEventResponse {
  data: {
    id: string;
  };
  error: boolean;
  message: string;
}

export interface UpdateEventRequest {
  name: string;
  startDate: string;
  endDate: string;
  durationMinutes: number;
  price: number;
  comment: string;
  calendarId: string;
}

export interface UpdateEventResponse {
  data: Event | null;
  error: boolean;
  message: string;
}

export interface GetEventResponse {
  data: Event | null;
  error: boolean;
  message: string;
}

export const eventApi = {
  async createEvent(
    eventData: CreateEventRequest
  ): Promise<CreateEventResponse> {
    const response = await fetch(
      `${API_CONFIG.EVENT_API_URL}${API_CONFIG.ENDPOINTS.EVENT_CREATE}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(eventData),
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  },

  async getAllEvents(telegramId: number): Promise<GetEventsResponse> {
    const response = await fetch(
      `${API_CONFIG.EVENT_API_URL}${API_CONFIG.ENDPOINTS.EVENT_GET_ALL}?telegramId=${telegramId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  },

  async getEventById(eventId: string): Promise<GetEventResponse> {
    const response = await fetch(
      `${API_CONFIG.EVENT_API_URL}${API_CONFIG.ENDPOINTS.EVENT_GET}/${eventId}`,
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

  async deleteEvent(
    eventId: string,
    telegramId: number
  ): Promise<DeleteEventResponse> {
    const response = await fetch(
      `${API_CONFIG.EVENT_API_URL}${API_CONFIG.ENDPOINTS.EVENT_DELETE}/${eventId}?telegramId=${telegramId}`,
      {
        method: "DELETE",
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

  async updateEvent(
    eventId: string,
    telegramId: number,
    eventData: UpdateEventRequest
  ): Promise<UpdateEventResponse> {
    const response = await fetch(
      `${API_CONFIG.EVENT_API_URL}${API_CONFIG.ENDPOINTS.EVENT_UPDATE}/${eventId}?telegramId=${telegramId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(eventData),
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  },
};
