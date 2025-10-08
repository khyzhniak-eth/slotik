import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { bookingApi, type Booking } from "@/api/bookingApi";
import { useAuth } from "@/contexts/AuthContext";

interface BookingContextType {
  bookings: Booking[];
  isLoading: boolean;
  error: string | null;
  refetchBookings: () => Promise<void>;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

interface BookingProviderProps {
  children: ReactNode;
}

export function BookingProvider({ children }: BookingProviderProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      setError(null);

      if (!user?.telegramId) {
        throw new Error("No telegram ID found");
      }

      const response = await bookingApi.getAllBookings(user.telegramId);

      if (response.error) {
        throw new Error(response.message);
      }

      setBookings(response.data);
    } catch (err) {
      console.error("Error fetching bookings:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch bookings");
    } finally {
      setIsLoading(false);
    }
  };

  const refetchBookings = async () => {
    await fetchBookings();
  };

  useEffect(() => {
    if (user?.telegramId) {
      fetchBookings();
    }
  }, [user?.telegramId]);

  const value: BookingContextType = {
    bookings,
    isLoading,
    error,
    refetchBookings,
  };

  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  );
}

export function useBookings(): BookingContextType {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error("useBookings must be used within a BookingProvider");
  }
  return context;
}
