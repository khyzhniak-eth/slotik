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
  type CreateBookingRequest,
} from "@/api/bookingApi";
import EventCard from "@/components/card/EventCard";
import { Calendar } from "@/components/ui/calendar";
import { LoaderCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { buttonVariants } from "@/types";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useBookings } from "@/contexts/BookingContext";
import Dialog from "@/components/dialogs/Dialog";
import PaymentQRDialog from "@/components/dialogs/PaymentQRDialog";
import { phantomApi, type PaymentData } from "@/api/phantomApi";
interface EventBookingPageProps {}

type BookingStep = 1 | 2 | 3;

export default function EventBookingPage({}: EventBookingPageProps) {
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId: string }>();
  const { user, refetchUser } = useAuth();
  const { refetchBookings } = useBookings();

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
  const [showWalletDialog, setShowWalletDialog] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentLink, setPaymentLink] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);

  const isMobile =
    window.Telegram?.WebApp?.platform === "android" ||
    window.Telegram?.WebApp?.platform === "ios";

  useEffect(() => {
    const fetchData = async () => {
      if (!eventId) {
        setLoading(false);
        return;
      }

      // Получаем primary calendar ID пользователя
      const primaryCalendar = user?.googleAccounts?.find(
        (account) => account.isPrimary
      );

      if (!primaryCalendar) {
        console.error("No primary calendar found");
        setLoading(false);
        return;
      }

      try {
        const [eventResponse, slotsResponse] = await Promise.all([
          eventApi.getEventById(eventId),
          bookingApi.getAvailableSlots(eventId, primaryCalendar.id),
        ]);

        if (!eventResponse.error && eventResponse.data) {
          const event = eventResponse.data;
          setEventData(event);

          // Проверяем если event платный и у пользователя нет кошелька
          if (event.price && event.price > 0 && !user?.wallet?.publicKey) {
            // Показываем диалог подключения кошелька
            setShowWalletDialog(true);
            return;
          }
        }

        if (!slotsResponse.error && slotsResponse.data) {
          setAvailableSlots(slotsResponse.data);
        }
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [eventId, user, navigate]);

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

  const handlePaymentSuccess = async (paymentData?: any) => {
    // Бэкенд уже создал бронирование при успешной оплате, просто делаем редирект
    if (paymentData && paymentData.bookingId && eventData && selectedDate) {
      setShowPaymentDialog(false);

      // Refresh bookings list
      await refetchBookings();

      // Найдем выбранный слот для получения полной информации
      const selectedDay = availableSlots.find((day) => {
        const dayDate = new Date(day.date);
        return dayDate.toDateString() === selectedDate.toDateString();
      });

      const selectedSlot = selectedDay?.slots.find((slot) => {
        return slot.startDate === selectedTime;
      });

      const guestEmails = additionalGuests.filter(
        (email) => email.trim() !== ""
      );
      const telegramUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
      const telegramId = telegramUser?.id || "123456789";

      // Navigate to booking success page с данными от бэкенда
      const successParams = new URLSearchParams({
        id: paymentData.bookingId,
        eventId: eventId || "",
        eventName: eventData.name || "Event",
        price: eventData.price?.toString() || "0",
        durationMinutes: eventData.durationMinutes?.toString() || "30",
        telegramId: telegramId.toString(),
        userEmail: guestEmail,
        summary: paymentData.summary || eventData.name || "Booking",
        guestEmail: (paymentData.guestEmail || guestEmails).join(","),
        startDateTime:
          paymentData.startDateTime || selectedSlot?.startDate || "",
        endDateTime: paymentData.endDateTime || selectedSlot?.endDate || "",
        googleMeetLink: "", // Будет заполнено бэкендом
        comment: paymentData.comment || notes || "",
        googleEventId: "",
        transaction: paymentData.transaction || "",
        explorerUrl: paymentData.explorerUrl || "",
      });

      navigate(`/webapp/booking-success?${successParams.toString()}`);
    } else {
      setShowPaymentDialog(false);
    }
  };

  const handlePaymentClose = () => {
    setShowPaymentDialog(false);
    setPaymentId("");
    setPaymentLink("");
  };

  const createPaymentAndRedirect = async () => {
    if (!eventId || !selectedDate || !selectedTime || !eventData) {
      toast.error("Missing booking information");
      return;
    }

    // Блокируем повторные нажатия во время обработки платежа
    if (isProcessingPayment) return;

    setIsProcessingPayment(true);

    try {
      const telegramUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
      const telegramId = String(telegramUser?.id) || "123456789";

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

      const paymentData: PaymentData = {
        telegramId,
        type: "BOOKING",
        eventId,
        userEmail: guestEmail,
        guestEmail: guestEmails,
        summary: eventData.name || "Booking",
        startDateTime: selectedSlot.startDate,
        endDateTime: selectedSlot.endDate,
        comment: notes || undefined,
      };

      const response = await phantomApi.createPayment(paymentData);

      if (response.error || !response.data) {
        toast.error("Failed to create payment", {
          description: response.message || "Unknown error occurred",
        });
        return;
      }

      const paymentUrl = response.data.link;
      const paymentIdFromResponse = response.data.id;

      if (paymentUrl && paymentIdFromResponse) {
        setPaymentId(paymentIdFromResponse);
        setPaymentLink(paymentUrl);

        // Проверяем платформу (как в SubscriptionPage)
        const tg = window.Telegram.WebApp;
        const isMobile = tg.platform === "android" || tg.platform === "ios";

        if (isMobile) {
          // На мобиле закрываем приложение и открываем ссылку
          tg.close();
          tg.openLink(paymentUrl, {
            try_instant_view: false,
          });
        } else {
          // На ПК показываем QR dialog
          setShowPaymentDialog(true);
        }
      } else {
        toast.error("Payment URL not received");
      }
    } catch (error) {
      console.error("Payment creation error:", error);
      toast.error("Failed to create payment");
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const formatTimeFromISO = (isoString: string): string => {
    const date = new Date(isoString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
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

  if (!eventData) {
    return (
      <Layout hasBottomNavigation={false} hasHeader={false}>
        <AnimatedContainer
          duration={0.15}
          animation="blur"
          className={`px-5 flex items-center justify-center min-h-screen`}
        >
          <div className="text-orange text-montserrat-semibold-lg">
            Event not found
          </div>
        </AnimatedContainer>
      </Layout>
    );
  }

  const formatSelectedDateTime = () => {
    if (!selectedDate || !selectedTime || !eventData) return "";

    const selectedSlot = getAvailableTimesForDate(selectedDate).find(
      (slot) => slot.startDate === selectedTime
    );

    if (!selectedSlot) return "";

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

  const submitBooking = async () => {
    if (!eventId || !selectedDate || !selectedTime || !eventData) {
      toast.error("Missing booking information");
      return;
    }

    setSubmitting(true);

    try {
      const telegramUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
      const telegramId = Number(telegramUser?.id) || 123456789;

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

      const bookingData: CreateBookingRequest = {
        eventId,
        telegramId,
        summary: eventData.name || "Booking",
        userEmail: guestEmail,
        guestEmail: guestEmails,
        startDateTime: selectedSlot.startDate,
        endDateTime: selectedSlot.endDate,
        comment: notes || undefined,
      };

      const response = await bookingApi.createBooking(bookingData);

      if (response.error) {
        toast.error(response.message || "Failed to create booking");
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
      } else {
        console.log("Booking created successfully:", response);
        toast.success("Booking created successfully!");
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred(
          "success"
        );

        // Refresh bookings list
        await refetchBookings();

        // Navigate to booking success page with booking data (for free events)
        const successParams = new URLSearchParams({
          id: response.data || "unknown",
          eventId: eventId,
          eventName: eventData.name || "Event",
          price: eventData.price?.toString() || "0",
          durationMinutes: eventData.durationMinutes?.toString() || "30",
          telegramId: telegramId.toString(),
          userEmail: guestEmail,
          summary: eventData.name || "Booking",
          guestEmail: guestEmails.join(","),
          startDateTime: selectedSlot.startDate,
          endDateTime: selectedSlot.endDate,
          googleMeetLink: "", // Free events don't have meet links initially
          comment: notes || "",
          googleEventId: "",
        });

        navigate(`/webapp/booking-success?${successParams.toString()}`);
      }
    } catch (error) {
      console.error("Booking creation error:", error);
      toast.error("Failed to create booking");
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinue = async () => {
    if (submitting || isProcessingPayment) return;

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
      if (guestName.trim() === "") {
        toast.error("Please enter your name");
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
        return;
      }
      if (guestEmail.trim() === "") {
        toast.error("Please enter your email");
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
        return;
      }

      if (eventData && eventData.price && eventData.price > 0) {
        // Создаем payment и редиректим
        await createPaymentAndRedirect();
      } else {
        // Бесплатное событие - создаем booking напрямую
        await submitBooking();
      }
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
    if (submitting || isProcessingPayment) return false;

    switch (currentStep) {
      case 1:
        return selectedDate !== undefined;
      case 2:
        return selectedTime !== "";
      case 3:
        return guestName.trim() !== "" && guestEmail.trim() !== "";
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

  const handleConnectWallet = async () => {
    setShowWalletDialog(false);
    navigate("/webapp/profile?wallet=connect");
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-montserrat-semibold-2xl text-orange mb-2">
          Select date
        </h1>
      </div>

      <EventCard event={eventData} />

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
            defaultMonth={new Date()}
            selected={selectedDate}
            onSelect={(date) => {
              window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
              setSelectedDate(date);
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
          Select time
        </h1>
      </div>

      <EventCard event={eventData} />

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
        <EventCard event={eventData} />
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
            type="text"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            className="w-full bg-white border-orange-sm rounded-[1rem] px-4 py-3 text-input"
            placeholder="Name"
            onFocus={() => setIsInputFocused(true)}
            onBlur={() => setIsInputFocused(false)}
          />
        </div>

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
                  Creating...
                </div>
              ) : isProcessingPayment ? (
                <div className="flex items-center gap-2">
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Processing...
                </div>
              ) : currentStep === 3 ? (
                eventData && eventData.price && eventData.price > 0 ? (
                  "Pay & Book"
                ) : (
                  "Create Booking"
                )
              ) : (
                "Continue"
              )}
            </Button>
          </div>
        </div>
      )}

      {showWalletDialog && (
        <Dialog
          message="Connect your Phantom wallet to receive payments for calls and make app purchases."
          confirmText="Connect"
          onConfirm={handleConnectWallet}
          onClose={() => setShowWalletDialog(false)}
        />
      )}

      {showPaymentDialog && paymentLink && paymentId && (
        <PaymentQRDialog
          qrLink={paymentLink}
          paymentId={paymentId}
          onClose={handlePaymentClose}
          onPaymentSuccess={handlePaymentSuccess}
          refetchUser={refetchUser}
        />
      )}
    </Layout>
  );
}
