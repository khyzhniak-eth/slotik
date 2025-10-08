import BookingCard from "@/components/card/BookingCard";
import DefaultLoader from "@/components/loader/DefaultLoader";
import { useBookings } from "@/contexts/BookingContext";
import type { Booking } from "@/api/bookingApi";

interface BookedListProps {
  className?: string;
  emptyMessage?: string;
  onBookingClick?: (booking: Booking) => void;
}

export default function BookedList({
  className = "",
  emptyMessage = "No bookings found",
  onBookingClick,
}: BookedListProps) {
  const { bookings, isLoading } = useBookings();

  if (isLoading) {
    return <DefaultLoader />;
  }

  if (bookings.length === 0) {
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
      {bookings.map((booking) => (
        <BookingCard
          key={booking.id}
          booking={booking}
          onClick={() => onBookingClick?.(booking)}
        />
      ))}
    </div>
  );
}
