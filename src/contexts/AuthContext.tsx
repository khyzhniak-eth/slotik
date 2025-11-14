import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { profileApi, type UserProfile } from "@/api/profileApi";

interface AuthContextType {
  user: UserProfile | null;
  telegramUser: any;
  webApp: any;
  telegramId: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasProfile: boolean;
  login: (telegramId: string, userData: UserProfile) => void;
  logout: (navigate?: (path: string) => void) => void;
  refetchUser: () => Promise<void>;
  checkProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const telegramUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
  const webApp = window.Telegram?.WebApp;
  const [user, setUser] = useState<UserProfile | null>(null);
  const [telegramId, setTelegramId] = useState<string | null>(null);
  const [hasProfile, setHasProfile] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedTelegramId = localStorage.getItem("telegramId");
    const savedUserData = localStorage.getItem("userData");
    const savedHasProfile = localStorage.getItem("hasProfile");

    if (savedTelegramId && savedUserData && savedHasProfile === "true") {
      try {
        const userData = JSON.parse(savedUserData);
        setTelegramId(savedTelegramId);
        setUser(userData);
        setHasProfile(true);
      } catch (error) {
        localStorage.removeItem("telegramId");
        localStorage.removeItem("userData");
        localStorage.removeItem("hasProfile");
      }
    }
  }, []);

  const checkProfile = async () => {
    if (telegramUser && telegramUser.id) {
      const tgId = telegramUser.id.toString();

      setTelegramId(tgId);
      setIsLoading(true);

      try {
        const profileResponse = await profileApi.getProfile(tgId);

        if (profileResponse.error || !profileResponse.data) {
          setHasProfile(false);
          setUser(null);
          localStorage.removeItem("userData");
          localStorage.removeItem("hasProfile");
        } else {
          setHasProfile(true);
          setUser(profileResponse.data);
          localStorage.setItem(
            "userData",
            JSON.stringify(profileResponse.data)
          );
          localStorage.setItem("hasProfile", "true");
        }
      } catch (error) {
        setHasProfile(false);
        setUser(null);
      }

      localStorage.setItem("telegramId", tgId);
      setIsLoading(false);
    } else {
      setTelegramId(null);
      setHasProfile(false);
      setUser(null);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (typeof window === "undefined" || !window.Telegram?.WebApp) {
        setIsLoading(false);
        return;
      }

      if (telegramUser && telegramUser.id) {
        checkProfile();
      } else {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [telegramUser?.id]);

  const login = (tgId: string, userData: UserProfile) => {
    setTelegramId(tgId);
    setUser(userData);
    setHasProfile(true);

    localStorage.setItem("telegramId", tgId);
    localStorage.setItem("userData", JSON.stringify(userData));
    localStorage.setItem("hasProfile", "true");
  };

  const logout = (navigate?: (path: string) => void) => {
    setTelegramId(null);
    setUser(null);
    setHasProfile(false);

    localStorage.removeItem("telegramId");
    localStorage.removeItem("userData");
    localStorage.removeItem("hasProfile");

    if (navigate) {
      navigate("/webapp/login");
    } else {
      window.location.href = "/webapp/login";
    }
  };

  const refetchUser = async () => {
    if (telegramId) {
      try {
        const profileResponse = await profileApi.getProfile(telegramId);

        if (profileResponse.error || !profileResponse.data) {
          setHasProfile(false);
          setUser(null);
          localStorage.removeItem("userData");
          localStorage.removeItem("hasProfile");
        } else {
          setHasProfile(true);
          setUser(profileResponse.data);
          localStorage.setItem(
            "userData",
            JSON.stringify(profileResponse.data)
          );
          localStorage.setItem("hasProfile", "true");
        }
      } catch (error) {
        setHasProfile(false);
        setUser(null);
        localStorage.removeItem("userData");
        localStorage.removeItem("hasProfile");
      }
    }
  };

  const value: AuthContextType = {
    user,
    telegramUser,
    webApp,
    telegramId,
    isAuthenticated: !!telegramId && hasProfile,
    isLoading,
    hasProfile,
    login,
    logout,
    refetchUser,
    checkProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
