import { API_CONFIG } from "./config";

export interface ApiResponse<T> {
  data: T | null;
  error: boolean;
  message: string;
}

export interface PhantomConnectData {
  uid: string;
  data: string;
  nonce: string;
  phantom_encryption_public_key: string;
}

export interface PaymentData {
  telegramId: string;
  type: "BOOKING" | "SUBSCRIPTION";
  eventId?: string;
  userEmail?: string;
  guestEmail?: string[];
  summary?: string;
  startDateTime?: string;
  endDateTime?: string;
  comment?: string;
}

export interface TransactionData {
  paymentId: string;
  data: string;
  nonce: string;
}

export interface ConnectLinkResponse {
  connectUrl: string;
  logId: string;
}

export interface PaymentResponse {
  id: string;
  link: string;
}

export interface TransactionResponse {
  id: string;
  senderTelegramId: string;
  senderWallet: string;
  receiverWallet: string;
  lamports: number;
  status: "PENDING" | "COMPLETED" | "CANCELLED";
  type: "BOOKING" | "SUBSCRIPTION";
  transaction: string;
  createdAt: string;
  confirmedAt?: string;
  bookingId?: string;
}

export interface WalletLogResponse {
  id: string;
  telegramId: number;
  success: boolean;
  action: string;
  createdAt: string;
}

export const phantomApi = {
  async getConnectLink(uid: string): Promise<ApiResponse<ConnectLinkResponse>> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PHANTOM_CONNECT}?uid=${uid}`,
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

      const result: ApiResponse<ConnectLinkResponse> = await response.json();
      return result;
    } catch (error) {
      console.error("Error getting Phantom connect link:", error);
      return {
        data: null,
        error: true,
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  },

  async handleConnect(
    connectData: PhantomConnectData
  ): Promise<ApiResponse<null>> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PHANTOM_HANDLE_CONNECT}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(connectData),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse<null> = await response.json();
      return result;
    } catch (error) {
      console.error("Error handling Phantom connect:", error);
      return {
        data: null,
        error: true,
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  },

  async deleteWallet(telegramId: string): Promise<ApiResponse<null>> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PHANTOM_DELETE}?uid=${telegramId}`,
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
      console.error("Error deleting Phantom wallet:", error);
      return {
        data: null,
        error: true,
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  },

  async getWalletLog(logId: string): Promise<ApiResponse<WalletLogResponse>> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PHANTOM_GET_LOG}?uid=${logId}`,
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

      const result: ApiResponse<WalletLogResponse> = await response.json();
      return result;
    } catch (error) {
      console.error("Error getting wallet log:", error);
      return {
        data: null,
        error: true,
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  },

  async createPayment(
    paymentData: PaymentData
  ): Promise<ApiResponse<PaymentResponse>> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PHANTOM_CREATE_PAYMENT}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(paymentData),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse<PaymentResponse> = await response.json();
      return result;
    } catch (error) {
      console.error("Error creating payment:", error);
      return {
        data: null,
        error: true,
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  },

  async getTransaction(
    paymentId: string
  ): Promise<ApiResponse<TransactionResponse>> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PHANTOM_GET_TRANSACTION}/${paymentId}`,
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

      const result: ApiResponse<TransactionResponse> = await response.json();
      return result;
    } catch (error) {
      console.error("Error getting transaction:", error);
      return {
        data: null,
        error: true,
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  },

  async handleTransaction(
    transactionData: TransactionData
  ): Promise<ApiResponse<TransactionResponse>> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PHANTOM_HANDLE_TRANSACTION}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(transactionData),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse<TransactionResponse> = await response.json();
      return result;
    } catch (error) {
      console.error("Error handling transaction:", error);
      return {
        data: null,
        error: true,
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  },
};
