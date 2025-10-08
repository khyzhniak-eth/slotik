import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { eventApi, type Event, type GetEventsResponse } from "@/api/eventApi";
import { useAuth } from "@/contexts/AuthContext";

interface EventContextType {
  events: Event[];
  isLoading: boolean;
  error: string | null;
  refetchEvents: () => Promise<void>;
}

const EventContext = createContext<EventContextType | undefined>(undefined);

interface EventProviderProps {
  children: ReactNode;
}

export function EventProvider({ children }: EventProviderProps) {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchEvents = async () => {
    try {
      setIsLoading(true);
      setError(null);

      if (!user?.telegramId) {
        throw new Error("No telegram ID found");
      }

      const response: GetEventsResponse = await eventApi.getAllEvents(
        user.telegramId
      );

      if (response.error) {
        throw new Error(response.message);
      }

      setEvents(response.data);
    } catch (err) {
      console.error("Error fetching events:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch events");
    } finally {
      setIsLoading(false);
    }
  };

  const refetchEvents = async () => {
    await fetchEvents();
  };

  useEffect(() => {
    if (user?.telegramId) {
      fetchEvents();
    }
  }, [user?.telegramId]);

  const value: EventContextType = {
    events,
    isLoading,
    error,
    refetchEvents,
  };

  return (
    <EventContext.Provider value={value}>{children}</EventContext.Provider>
  );
}

export function useEvents(): EventContextType {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error("useEvents must be used within an EventProvider");
  }
  return context;
}
