import AnimatedContainer from "@/components/animation/AnimatedContainer";
import SuccessLogo from "@/assets/svg/success-logo.svg";
import { Button } from "@/components/ui/Button-custom";
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import BookingCard from "@/components/card/BookingCard";
import { bookingApi, type Booking } from "@/api/bookingApi";
import { LoaderCircle } from "lucide-react";

export default function BookingSuccessPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isCopied, setIsCopied] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  const bookingId = searchParams.get("id");
  const isEdit = searchParams.get("isEdit") === "true";

  useEffect(() => {
    const fetchBookingData = async () => {
      // Check if we have URL parameters (for free events)
      const hasUrlParams =
        searchParams.get("eventName") || searchParams.get("eventId");

      if (hasUrlParams) {
        // Create booking from URL parameters (free events)
        const mockBooking: Booking = {
          id: bookingId || "temp-id",
          type: "my-booking",
          eventId: searchParams.get("eventId") || "temp-event",
          eventName: searchParams.get("eventName") || "Event",
          price: parseFloat(searchParams.get("price") || "0"),
          durationMinutes: parseInt(
            searchParams.get("durationMinutes") || "30"
          ),
          telegramId: parseInt(searchParams.get("telegramId") || "0"),
          userEmail: searchParams.get("userEmail") || "",
          summary:
            searchParams.get("summary") ||
            searchParams.get("eventName") ||
            "Event",
          guestEmail: searchParams.get("guestEmail") || "",
          startDateTime:
            searchParams.get("startDateTime") || new Date().toISOString(),
          endDateTime:
            searchParams.get("endDateTime") || new Date().toISOString(),
          googleMeetLink: searchParams.get("googleMeetLink") || "",
          comment: searchParams.get("comment") || "",
          googleEventId: searchParams.get("googleEventId") || "",
        };
        setBooking(mockBooking);
        setLoading(false);
        return;
      }

      // Fetch from API (paid events)
      if (!bookingId) {
        setError("No booking ID provided");
        setLoading(false);
        return;
      }

      try {
        const response = await bookingApi.getBookingById(bookingId);

        if (response.error || !response.data) {
          setError(response.message || "Failed to load booking data");
        } else {
          setBooking(response.data);
        }
      } catch (error) {
        console.error("Error fetching booking:", error);
        setError("Failed to load booking data");
      } finally {
        setLoading(false);
      }
    };

    fetchBookingData();
  }, [bookingId, searchParams]);

  const handleCopyLink = async () => {
    if (!booking?.googleMeetLink) {
      toast.error("No meeting link available");
      return;
    }

    try {
      await navigator.clipboard.writeText(booking.googleMeetLink);
      setIsCopied(true);
      window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
      toast.success("Meeting link copied to clipboard!");

      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy link:", error);
      toast.error("Failed to copy link");
    }
  };

  const handleGoBack = () => {
    navigate("/webapp/home");
  };

  if (loading) {
    return (
      <AnimatedContainer
        duration={0.3}
        animation="blur"
        className="px-5 py-8 min-h-screen flex flex-col items-center justify-center"
      >
        <LoaderCircle className="w-16 h-16 text-orange animate-spin" />
        <p className="text-[#B4B4B4] text-montserrat-normal-base mt-4">
          Loading booking details...
        </p>
      </AnimatedContainer>
    );
  }

  if (error || !booking) {
    return (
      <AnimatedContainer
        duration={0.3}
        animation="blur"
        className="px-5 py-8 min-h-screen flex flex-col items-center justify-center"
      >
        <h1 className="text-montserrat-semibold-2xl text-orange mb-2">Error</h1>
        <p className="text-[#B4B4B4] text-montserrat-normal-base px-10 mb-8">
          {error || "Booking not found"}
        </p>
        <Button
          variant="outlined"
          onClick={handleGoBack}
          className="w-full max-w-sm"
        >
          Go back
        </Button>
      </AnimatedContainer>
    );
  }

  return (
    <AnimatedContainer
      duration={0.3}
      animation="blur"
      className="px-5 py-8 min-h-screen flex flex-col items-center justify-center"
    >
      {/* Success Message */}
      <div className="text-center mb-8">
        <h1 className="text-montserrat-semibold-2xl text-orange mb-2">
          {isEdit ? "Booking updated!" : "Booking successful!"}
        </h1>
        <p className="text-[#B4B4B4] text-montserrat-normal-base px-10">
          {isEdit
            ? "Your booking has been updated successfully."
            : "Your booking has been confirmed and scheduled."}
        </p>
      </div>

      {/* Success Icon */}
      <img
        src={SuccessLogo}
        alt="Success"
        className="w-32 h-32 rounded-[0.25rem] object-cover block mb-8"
      />

      {/* Meeting Link Section */}
      {booking.googleMeetLink && (
        <div className="w-full mb-8">
          <div className="relative mb-2">
            <div className="flex items-center bg-white border-[1px] border-[#FD612D] rounded-[1rem] overflow-hidden">
              <input
                type="text"
                value={booking.googleMeetLink}
                readOnly
                className="flex-1 bg-transparent px-4 py-3 text-montserrat-normal-base text-[#FE612D] border-0 outline-0 focus:outline-0"
                placeholder="Meeting link"
              />
              <button
                onClick={handleCopyLink}
                disabled={isCopied}
                className="bg-[#FD612D] rounded-l-[1rem] text-white px-8 py-3 text-montserrat-normal-base font-medium border-0"
              >
                {isCopied ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>
          <p className="text-montserrat-normal-sm text-[#B7B7BA] text-center">
            Your meeting link for the scheduled booking
          </p>
        </div>
      )}

      <BookingCard booking={booking} className="mb-8" />

      {/* Go Back Button */}
      <Button
        variant="outlined"
        onClick={handleGoBack}
        className="w-full max-w-sm"
      >
        Go back
      </Button>
    </AnimatedContainer>
  );
}
