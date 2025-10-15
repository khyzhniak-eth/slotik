import { API_CONFIG } from "./config";

export interface ApiResponse<T> {
  data: T | null;
  error: boolean;
  message: string;
}

export interface GoogleAccount {
  name: string;
  id: string;
  isPrimary: boolean;
  telegramId: number;
  picture: string;
  email: string;
}

export interface Wallet {
  publicKey: string | null;
  createdAt: string | null;
}

export interface Subscription {
  status: "Free" | "Premium" | "FREE" | "PREMIUM" | string;
  expiry: string | null;
}

export interface DayAvailability {
  start: string;
  end: string;
  checked: boolean;
}

export interface Availability {
  monday: DayAvailability;
  tuesday: DayAvailability;
  wednesday: DayAvailability;
  thursday: DayAvailability;
  friday: DayAvailability;
  saturday: DayAvailability;
  sunday: DayAvailability;
}

export interface AvailabilityUpdateRequest {
  mondayAvailable: boolean;
  mondayStart: string;
  mondayEnd: string;
  tuesdayAvailable: boolean;
  tuesdayStart: string;
  tuesdayEnd: string;
  wednesdayAvailable: boolean;
  wednesdayStart: string;
  wednesdayEnd: string;
  thursdayAvailable: boolean;
  thursdayStart: string;
  thursdayEnd: string;
  fridayAvailable: boolean;
  fridayStart: string;
  fridayEnd: string;
  saturdayAvailable: boolean;
  saturdayStart: string;
  saturdayEnd: string;
  sundayAvailable: boolean;
  sundayStart: string;
  sundayEnd: string;
}

export interface UserProfile {
  accountLimits?: number;
  wallet: Wallet;
  googleAccounts: GoogleAccount[];
  accountAddedAvailable: number;
  eventCreateAvailable: number;
  subscription: Subscription;
  availability: Availability;
  telegramId: number;
}

export const profileApi = {
  async getProfile(telegramId: string): Promise<ApiResponse<UserProfile>> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROFILE}?telegramId=${telegramId}`,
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

      const result: ApiResponse<UserProfile> = await response.json();
      return result;
    } catch (error) {
      console.error("Error fetching profile:", error);
      return {
        data: null,
        error: true,
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  },

  async deleteGoogleAccount(accountId: string): Promise<ApiResponse<null>> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DELETE_ACCOUNT}/${accountId}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse<null> = await response.json();
      return result;
    } catch (error) {
      console.error("Error deleting Google account:", error);
      return {
        data: null,
        error: true,
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  },

  async setPrimaryAccount(
    accountId: string,
    telegramId: string
  ): Promise<ApiResponse<{ accountId: string; isPrimary: boolean }>> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SET_PRIMARY_ACCOUNT}?accountId=${accountId}&telegramId=${telegramId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse<{ accountId: string; isPrimary: boolean }> =
        await response.json();
      return result;
    } catch (error) {
      console.error("Error setting primary account:", error);
      return {
        data: null,
        error: true,
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  },

  async updateAvailability(
    calendarId: string,
    availability: AvailabilityUpdateRequest
  ): Promise<ApiResponse<null>> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.UPDATE_AVAILABILITY}/${calendarId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(availability),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse<null> = await response.json();
      return result;
    } catch (error) {
      console.error("Error updating availability:", error);
      return {
        data: null,
        error: true,
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  },

  async resetAvailability(calendarId: string): Promise<ApiResponse<null>> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.RESET_AVAILABILITY}/${calendarId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse<null> = await response.json();
      return result;
    } catch (error) {
      console.error("Error resetting availability:", error);
      return {
        data: null,
        error: true,
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  },
};
