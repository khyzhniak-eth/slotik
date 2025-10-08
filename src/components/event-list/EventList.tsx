import EventCard from "@/components/card/EventCard";
import DefaultLoader from "@/components/loader/DefaultLoader";
import { useEvents } from "@/contexts/EventContext";
import type { Event } from "@/api/eventApi";

interface EventListProps {
  className?: string;
  emptyMessage?: string;
  onEventClick?: (event: Event) => void;
}

export default function EventList({
  className = "",
  emptyMessage = "No events found",
  onEventClick,
}: EventListProps) {
  const { events, isLoading } = useEvents();
  if (isLoading) {
    return <DefaultLoader />;
  }

  if (events.length === 0) {
    return (
      <div className={`flex justify-center items-center py-8 ${className}`}>
        <div className="text-white text-center">
          <p className="text-inter-normal-base">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {events.map((event) => (
        <EventCard
          key={event.id}
          event={event}
          onClick={() => onEventClick?.(event)}
        />
      ))}
    </div>
  );
}
