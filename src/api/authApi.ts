import { API_CONFIG } from "@/api/config";

export interface OAuthResponse {
  data: {
    oauthUrl: string;
  };
  error: boolean;
  message: string;
}

export interface OAuthCallbackResponse {
  data: {
    email: string;
    isFirstAccount: boolean;
  } | null;
  error: boolean;
  message: string;
}

export const authApi = {
  async getOAuthUrl(telegramId: string): Promise<OAuthResponse> {
    const response = await fetch(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH_OAUTH}?telegramId=${telegramId}`,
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

  async handleOAuthCallback(
    code: string,
    state: string
  ): Promise<OAuthCallbackResponse> {
    const url = `${API_CONFIG.BASE_URL}${
      API_CONFIG.ENDPOINTS.AUTH_OAUTH_CALLBACK
    }?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`;

    console.log("Making OAuth callback request to:", url);

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log("OAuth callback response status:", response.status);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  },
};
