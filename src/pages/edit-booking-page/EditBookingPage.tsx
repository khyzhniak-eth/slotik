import AnimatedContainer from "@/components/animation/AnimatedContainer";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/Button-custom";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { eventApi, type Event } from "@/api/eventApi";
import {
  bookingApi,
  type AvailableDay,
  type TimeSlot,
  type UpdateBookingRequest,
  type Booking,
} from "@/api/bookingApi";
import EventCard from "@/components/card/EventCard";
import { Calendar } from "@/components/ui/calendar";
import { LoaderCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { buttonVariants } from "@/types";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useBookings } from "@/contexts/BookingContext";

type BookingStep = 1 | 2 | 3;

export default function EditBookingPage() {
  const navigate = useNavigate();
  const { bookingId } = useParams<{ bookingId: string }>();
  const { user } = useAuth();
  const { refetchBookings } = useBookings();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [eventData, setEventData] = useState<Event | null>(null);
  const [availableSlots, setAvailableSlots] = useState<AvailableDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState<BookingStep>(1);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [additionalGuests, setAdditionalGuests] = useState<string[]>([]);
  const [isInputFocused, setIsInputFocused] = useState(false);

  const isMobile =
    window.Telegram?.WebApp?.platform === "android" ||
    window.Telegram?.WebApp?.platform === "ios";

  useEffect(() => {
    const fetchData = async () => {
      if (!bookingId) {
        setLoading(false);
        return;
      }

      try {
        // Fetch booking data
        const bookingResponse = await bookingApi.getBookingById(bookingId);

        if (bookingResponse.error || !bookingResponse.data) {
          toast.error("Failed to load booking");
          navigate("/webapp/home");
          return;
        }

        const bookingData = bookingResponse.data;
        setBooking(bookingData);

        // Pre-fill form data
        setGuestEmail(bookingData.userEmail);
        setNotes(bookingData.comment || "");
        
        // Parse guest emails
        if (bookingData.guestEmail) {
          let emails = bookingData.guestEmail;
          
          // Remove [ and ] if they exist
          if (emails.startsWith('[') && emails.endsWith(']')) {
            emails = emails.slice(1, -1);
          }
          
          const guestEmails = emails
            .split(",")
            .map((email) => email.trim())
            .filter((email) => email !== "");
          setAdditionalGuests(guestEmails);
        }

        // Set selected date and time
        const startDate = new Date(bookingData.startDateTime);
        setSelectedDate(startDate);
        setSelectedTime(bookingData.startDateTime);

        // Fetch event data if eventId exists
        if (bookingData.eventId) {
          const [eventResponse, slotsResponse] = await Promise.all([
            eventApi.getEventById(bookingData.eventId),
            bookingApi.getAvailableSlots(
              bookingData.eventId,
              user?.googleAccounts?.find((acc) => acc.isPrimary)?.id || ""
            ),
          ]);

          if (!eventResponse.error && eventResponse.data) {
            setEventData(eventResponse.data);
          }

          if (!slotsResponse.error && slotsResponse.data) {
            setAvailableSlots(slotsResponse.data);
          }
        }
      } catch (error) {
        console.error("Error fetching booking data:", error);
        toast.error("Failed to load booking");
        navigate("/webapp/home");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [bookingId, user, navigate]);

  const getAvailableTimesForDate = (date: Date): TimeSlot[] => {
    if (!date) return [];

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const dateString = `${year}-${month}-${day}`;

    const daySlots = availableSlots.find(
      (daySlot) => daySlot.date === dateString
    );
    return daySlots?.slots || [];
  };

  const formatTimeFromISO = (isoString: string): string => {
    const date = new Date(isoString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const formatSelectedDateTime = () => {
    if (!selectedDate || !selectedTime) return "";

    const selectedSlot = getAvailableTimesForDate(selectedDate).find(
      (slot) => slot.startDate === selectedTime
    );

    if (!selectedSlot) {
      // If slot not found, format the selected time directly
      const startTime = formatTimeFromISO(selectedTime);
      const dateStr = selectedDate.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      return `${startTime}, ${dateStr}`;
    }

    const startTime = formatTimeFromISO(selectedSlot.startDate);
    const endTime = formatTimeFromISO(selectedSlot.endDate);
    const dateStr = selectedDate.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    return `${startTime} - ${endTime}, ${dateStr}`;
  };

  const submitBookingUpdate = async () => {
    if (!bookingId || !selectedDate || !selectedTime || !booking) {
      toast.error("Missing booking information");
      return;
    }

    setSubmitting(true);

    try {
      const telegramUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
      const telegramId = Number(telegramUser?.id) || booking.telegramId;

      const selectedDay = availableSlots.find((day) => {
        const dayDate = new Date(day.date);
        return dayDate.toDateString() === selectedDate.toDateString();
      });

      const selectedSlot = selectedDay?.slots.find((slot) => {
        return slot.startDate === selectedTime;
      });

      if (!selectedSlot) {
        toast.error("Selected time slot not found");
        return;
      }

      const guestEmails = additionalGuests.filter(
        (email) => email.trim() !== ""
      );

      const updateData: UpdateBookingRequest = {
        telegramId,
        eventId: booking.eventId || "",
        summary: booking.summary || booking.eventName,
        userEmail: guestEmail,
        guestEmail: guestEmails,
        startDateTime: selectedSlot.startDate,
        endDateTime: selectedSlot.endDate,
        comment: notes || undefined,
      };

      const response = await bookingApi.updateBooking(bookingId, updateData);

      if (response.error) {
        toast.error(response.message || "Failed to update booking");
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
      } else {
        console.log("Booking updated successfully:", response);
        toast.success("Booking updated successfully!");
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred(
          "success"
        );

        // Refresh bookings list
        await refetchBookings();

        // Navigate to success page
        const successParams = new URLSearchParams({
          id: bookingId,
          eventId: booking.eventId || "",
          eventName: eventData?.name || booking.eventName || "Event",
          price: booking.price.toString(),
          durationMinutes: booking.durationMinutes.toString(),
          telegramId: telegramId.toString(),
          userEmail: guestEmail,
          summary: booking.summary || booking.eventName,
          guestEmail: guestEmails.join(","),
          startDateTime: selectedSlot.startDate,
          endDateTime: selectedSlot.endDate,
          googleMeetLink: booking.googleMeetLink || "",
          comment: notes || "",
          googleEventId: booking.googleEventId || "",
          isEdit: "true",
        });

        navigate(`/webapp/booking-success?${successParams.toString()}`);
      }
    } catch (error) {
      console.error("Booking update error:", error);
      toast.error("Failed to update booking");
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinue = async () => {
    if (submitting) return;

    if (currentStep === 1) {
      if (!selectedDate) {
        toast.error("Please select a date");
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
        return;
      }
    } else if (currentStep === 2) {
      if (!selectedTime) {
        toast.error("Please select a time");
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
        return;
      }
    } else if (currentStep === 3) {
      if (guestEmail.trim() === "") {
        toast.error("Please enter your email");
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
        return;
      }

      await submitBookingUpdate();
      return;
    }

    if (currentStep < 3) {
      setCurrentStep((prev) => (prev + 1) as BookingStep);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as BookingStep);
    } else {
      navigate(-1);
    }
  };

  const canContinue = () => {
    if (submitting) return false;

    switch (currentStep) {
      case 1:
        return selectedDate !== undefined;
      case 2:
        return selectedTime !== "";
      case 3:
        return guestEmail.trim() !== "";
      default:
        return false;
    }
  };

  const addGuestField = () => {
    setAdditionalGuests([...additionalGuests, ""]);
  };

  const updateGuest = (index: number, value: string) => {
    const updated = [...additionalGuests];
    updated[index] = value;
    setAdditionalGuests(updated);
  };

  const removeGuest = (index: number) => {
    const updated = additionalGuests.filter((_, i) => i !== index);
    setAdditionalGuests(updated);
  };

  if (loading) {
    return (
      <Layout hasBottomNavigation={false} hasHeader={false}>
        <div className="fixed inset-0 flex items-center justify-center">
          <LoaderCircle className="w-16 h-16 text-orange animate-spin" />
        </div>
      </Layout>
    );
  }

  if (!booking) {
    return (
      <Layout hasBottomNavigation={false} hasHeader={false}>
        <AnimatedContainer
          duration={0.15}
          animation="blur"
          className={`px-5 flex items-center justify-center min-h-screen`}
        >
          <div className="text-orange text-montserrat-semibold-lg">
            Booking not found
          </div>
        </AnimatedContainer>
      </Layout>
    );
  }

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-montserrat-semibold-2xl text-orange mb-2">
          Select new date
        </h1>
      </div>

      {eventData && <EventCard event={eventData} />}

      <div className="bg-white border-orange-sm rounded-[1rem] ">
        <style>{`
          .date-picker-booking {
            font-family: 'Inter', sans-serif;
          }
          .date-picker-booking .rdp-day_selected,
          .date-picker-booking [data-selected="true"] {
            background-color: #ff5e2c !important;
            color: white !important;
            font-weight: 600 !important;
            border-radius: 0.5rem !important;
          }
          .date-picker-booking .rdp-day_disabled {
            color: #d1d5db !important;
            background-color: transparent !important;
            cursor: not-allowed !important;
            opacity: 0.5 !important;
          }
          .date-picker-booking .rdp-day_today:not(.rdp-day_selected) {
            background-color: rgba(255, 94, 44, 0.1) !important;
            color: #ff5e2c !important;
            font-weight: 600 !important;
          }
          .date-picker-booking .rdp-caption_label {
            font-family: 'Montserrat', sans-serif !important;
            font-weight: 600 !important;
            color: #ff5e2c !important;
          }
        `}</style>
        <div className="date-picker-booking flex justify-center">
          <Calendar
            mode="single"
            defaultMonth={selectedDate || new Date()}
            selected={selectedDate}
            onSelect={(date) => {
              window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
              setSelectedDate(date);
              setSelectedTime(""); // Reset time when date changes
            }}
            numberOfMonths={1}
            className="mx-auto"
            disabled={(date) => {
              if (date < new Date(new Date().setHours(0, 0, 0, 0))) {
                return true;
              }

              if (availableSlots.length === 0) {
                return true;
              }

              const year = date.getFullYear();
              const month = String(date.getMonth() + 1).padStart(2, "0");
              const day = String(date.getDate()).padStart(2, "0");
              const dateString = `${year}-${month}-${day}`;

              const isAvailable = availableSlots.some(
                (daySlot) => daySlot.date === dateString
              );

              return !isAvailable;
            }}
          />
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-montserrat-semibold-2xl text-orange mb-2">
          Select new time
        </h1>
      </div>

      {eventData && <EventCard event={eventData} />}

      <div className="grid grid-cols-4 gap-3">
        {selectedDate ? (
          getAvailableTimesForDate(selectedDate).map((timeSlot) => {
            const timeDisplay = formatTimeFromISO(timeSlot.startDate);
            return (
              <motion.button
                key={timeSlot.startDate}
                onClick={() => {
                  window.Telegram?.WebApp?.HapticFeedback?.impactOccurred(
                    "light"
                  );
                  setSelectedTime(timeSlot.startDate);
                }}
                whileTap={buttonVariants.tap}
                className={`h-10 px-2 rounded-[1rem] border flex items-center justify-center text-montserrat-normal-2base transition-all ${
                  selectedTime === timeSlot.startDate
                    ? "bg-orange text-white border-orange"
                    : "bg-white text-orange border-orange/30 hover:border-orange"
                }`}
              >
                {timeDisplay}
              </motion.button>
            );
          })
        ) : (
          <div className="col-span-4 text-center text-gray-500 py-8">
            Please select a date first
          </div>
        )}
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        {eventData && <EventCard event={eventData} />}
        {selectedDate && selectedTime && (
          <div className="bg-white border-orange-sm rounded-[1rem] p-4">
            <div className="text-orange text-montserrat-semibold-base mb-2">
              Selected Time:
            </div>
            <div className="text-orange text-inter-normal-sm">
              {formatSelectedDateTime()}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <input
            type="email"
            value={guestEmail}
            onChange={(e) => setGuestEmail(e.target.value)}
            className="w-full bg-white border-orange-sm rounded-[1rem] px-4 py-3 text-input"
            placeholder="Email"
            onFocus={() => setIsInputFocused(true)}
            onBlur={() => setIsInputFocused(false)}
          />
        </div>

        <motion.button
          onClick={() => {
            window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
            addGuestField();
          }}
          whileTap={buttonVariants.tap}
          className="flex items-center gap-2 text-orange text-inter-normal-base"
        >
          <div className="w-6 h-6 bg-orange rounded-full flex items-center justify-center">
            <span className="text-white text-sm">+</span>
          </div>
          Add Guests
        </motion.button>

        {additionalGuests.map((guest, index) => (
          <div key={index} className="flex gap-2">
            <input
              type="email"
              value={guest}
              onChange={(e) => updateGuest(index, e.target.value)}
              className="flex-1 bg-white border-orange-sm rounded-[1rem] px-4 py-3 text-input"
              placeholder="Guest email"
              onFocus={() => setIsInputFocused(true)}
              onBlur={() => setIsInputFocused(false)}
            />
            <button
              onClick={() => removeGuest(index)}
              className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center"
            >
              <span className="text-white">×</span>
            </button>
          </div>
        ))}

        <div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-white border-orange-sm rounded-[1rem] px-4 py-3 text-input resize-none"
            rows={4}
            placeholder="Please share anything that will help prepare for meeting."
            onFocus={() => setIsInputFocused(true)}
            onBlur={() => setIsInputFocused(false)}
          />
        </div>
      </div>
    </div>
  );

  return (
    <Layout hasBottomNavigation={false} hasHeader={true}>
      <AnimatedContainer
        duration={0.15}
        animation="blur"
        className={`px-5 ${isInputFocused && isMobile ? "pb-104" : "pb-32"}`}
      >
        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              {renderStep1()}
            </motion.div>
          )}
          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              {renderStep2()}
            </motion.div>
          )}
          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              {renderStep3()}
            </motion.div>
          )}
        </AnimatePresence>
      </AnimatedContainer>

      {!(isInputFocused && isMobile) && (
        <div className="fixed bottom-4 left-0 right-0 px-5 py-4">
          <div className="flex gap-3">
            <Button variant="outlined" className="flex-1" onClick={handleBack}>
              Back
            </Button>
            <Button
              variant="filled"
              className="flex-1"
              onClick={handleContinue}
              unactive={!canContinue()}
            >
              {submitting ? (
                <div className="flex items-center gap-2">
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Updating...
                </div>
              ) : currentStep === 3 ? (
                "Update Booking"
              ) : (
                "Continue"
              )}
            </Button>
          </div>
        </div>
      )}
    </Layout>
  );
}

