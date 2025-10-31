import AnimatedContainer from "@/components/animation/AnimatedContainer";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/Button-custom";
import { useState, useEffect } from "react";
import { ChevronDown, Calendar } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { type DateRange } from "react-day-picker";
import DurationDialog from "@/components/dialogs/DurationDialog";
import DateRangeDialog from "@/components/dialogs/DateRangeDialog";
import { eventApi, type UpdateEventRequest, type Event } from "@/api/eventApi";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import SplitText from "@/components/animation/SplitText";
import { useEvents } from "@/contexts/EventContext";

export default function EditEventPage() {
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId: string }>();
  const { user, refetchUser } = useAuth();
  const { events, refetchEvents } = useEvents();

  const [event, setEvent] = useState<Event | null>(null);
  const [eventName, setEventName] = useState("");
  const [duration, setDuration] = useState("30 min");
  const [price, setPrice] = useState("");
  const [selectedDateRange, setSelectedDateRange] = useState<
    DateRange | undefined
  >();
  const [description, setDescription] = useState("");
  const [isDescriptionFocused, setIsDescriptionFocused] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [showDurationDialog, setShowDurationDialog] = useState(false);
  const [showDateRangeDialog, setShowDateRangeDialog] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isPaidEvent, setIsPaidEvent] = useState<boolean | null>(null);

  const isMobile =
    window.Telegram?.WebApp?.platform === "android" ||
    window.Telegram?.WebApp?.platform === "ios";

  useEffect(() => {
    if (eventId && events.length > 0) {
      const foundEvent = events.find((e) => e.id === eventId);
      if (foundEvent) {
        setEvent(foundEvent);
        setEventName(foundEvent.name);
        setDuration(`${foundEvent.durationMinutes} min`);
        setPrice(foundEvent.price.toString());
        setDescription(foundEvent.comment || "");
        setIsPaidEvent(foundEvent.price > 0);

        // Set date range
        setSelectedDateRange({
          from: new Date(foundEvent.startDate),
          to: new Date(foundEvent.endDate),
        });
      } else {
        // Event not found, redirect back
        navigate("/webapp/events");
      }
    }
  }, [eventId, events, navigate]);

  const formatDateRange = (dateRange: DateRange | undefined) => {
    if (!dateRange?.from) return "Select dates";

    const formatDate = (date: Date) => {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    };

    if (dateRange.to && dateRange.to.getTime() !== dateRange.from.getTime()) {
      return `${formatDate(dateRange.from)} - ${formatDate(dateRange.to)}`;
    }
    return formatDate(dateRange.from);
  };

  const handleUpdateEvent = async () => {
    if (!event || !user?.telegramId) return;

    if (!eventName.trim()) {
      toast.error("Please enter event name");
      return;
    }

    if (!selectedDateRange?.from) {
      toast.error("Please select event dates");
      return;
    }

    if (isPaidEvent && !user?.wallet?.publicKey) {
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
      toast.error("Wallet not connected");
      return;
    }

    const durationInMinutes = parseInt(duration.replace(" min", ""));

    const formatDate = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    const startDate = `${formatDate(selectedDateRange.from)}T00:00:00`;
    const endDate = `${formatDate(
      selectedDateRange.to || selectedDateRange.from
    )}T23:59:59.999`;

    const primaryCalendar = user?.googleAccounts?.find(
      (account) => account.isPrimary
    );

    if (!primaryCalendar) {
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
      toast.error("No primary calendar found");
      return;
    }

    const eventData: UpdateEventRequest = {
      name: eventName, 
      startDate,
      endDate,
      durationMinutes: durationInMinutes,
      price: isPaidEvent ? parseFloat(price) || 0 : 0,
      comment: description,
      calendarId: primaryCalendar.id,
    };

    try {
      setIsUpdating(true);
      const response = await eventApi.updateEvent(
        event.id,
        user.telegramId,
        eventData
      );

      if (response.error) {
        throw new Error(response.message);
      }

      await Promise.all([refetchEvents(), refetchUser()]);

      navigate("/webapp/events");

      setTimeout(() => {
        toast.success("Event updated successfully");
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred(
          "success"
        );
      }, 100);
    } catch (error) {
      console.error("Error updating event:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to update event"
      );
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
    } finally {
      setIsUpdating(false);
    }
  };

  if (!event) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-inter-normal-base text-orange">
              Loading event...
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout hasBottomNavigation={false} hasHeader={false}>
      <AnimatedContainer
        duration={0.15}
        animation="blur"
        className={`px-5 ${
          (isDescriptionFocused || isInputFocused) && isMobile
            ? "pb-104"
            : "pb-32"
        }`}
      >
        <div className="mb-8">
          <h1 className="text-montserrat-semibold-2xl text-orange mb-8">
            Edit event
          </h1>

          <div className="space-y-6">
            <div>
              <label className="text-orange inter-700 mb-2 block">
                Event Name
              </label>
              <input
                type="text"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                className="w-full bg-white border-orange-sm rounded-[1rem] px-4 py-3 text-input"
                placeholder="Enter event name"
                enterKeyHint="done"
                onFocus={() => setIsInputFocused(true)}
                onBlur={() => setIsInputFocused(false)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.currentTarget.blur();
                  }
                }}
              />
            </div>

            <div
              className={`grid gap-4 ${
                isPaidEvent ? "grid-cols-2" : "grid-cols-1"
              }`}
            >
              <div>
                <label className="text-orange inter-700 mb-2 block">
                  Duration
                </label>
                <div className="relative">
                  <button
                    onClick={() => setShowDurationDialog(true)}
                    className="w-full bg-white border-orange-sm rounded-[1rem] px-4 py-3 text-input text-left"
                  >
                    {duration}
                  </button>
                  <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-orange pointer-events-none" />
                </div>
              </div>
              {isPaidEvent && (
                <div>
                  <label className="text-orange inter-700 mb-2 block">
                    Price
                  </label>
                  <div className="relative">
                    <span
                      className="absolute left-4 top-1/2 transform -translate-y-1/2"
                      style={{
                        color: "#B7B7BA",
                        fontFamily: "Inter",
                        fontSize: "0.8125rem",
                        fontStyle: "normal",
                        fontWeight: 400,
                        lineHeight: "normal",
                      }}
                    >
                      $
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={price}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (/^\d*\.?\d*$/.test(value)) {
                          setPrice(value);
                        }
                      }}
                      className="w-full bg-white border-orange-sm rounded-[1rem] px-4 py-3 pl-7 text-input"
                      placeholder="0.00"
                      enterKeyHint="done"
                      onFocus={() => setIsInputFocused(true)}
                      onBlur={() => setIsInputFocused(false)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.currentTarget.blur();
                        }
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="text-orange inter-700 mb-2 block">
                Date range
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={formatDateRange(selectedDateRange)}
                  className="w-full bg-white border-orange-sm rounded-[1rem] px-4 py-3 pl-12 text-input cursor-pointer"
                  readOnly
                  onClick={() => setShowDateRangeDialog(true)}
                />
                <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-orange pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="text-orange inter-700 mb-2 block">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-white border-orange-sm rounded-[1rem] px-4 py-3 text-input resize-none"
                rows={6}
                placeholder="Describe your event..."
                enterKeyHint="done"
                onFocus={() => {
                  setIsDescriptionFocused(true);
                  if (isMobile) {
                    setTimeout(() => {
                      const mainContainer = document.querySelector("main");
                      if (mainContainer) {
                        mainContainer.scrollTo({
                          top: mainContainer.scrollHeight,
                          behavior: "smooth",
                        });
                      }
                    }, 100);
                  }
                }}
                onBlur={() => {
                  setIsDescriptionFocused(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.ctrlKey) {
                    e.currentTarget.blur();
                  }
                }}
              />
            </div>
          </div>
        </div>
      </AnimatedContainer>

      {!((isDescriptionFocused || isInputFocused) && isMobile) && (
        <div className="fixed bottom-0 left-0 right-0 px-5 pt-4 pb-6 bg-white safe-area-pb">
          <div className="flex gap-3">
            <Button
              variant="outlined"
              className="flex-1 bg-white"
              onClick={() => navigate("/webapp/events")}
            >
              Back
            </Button>
            <Button
              variant="filled"
              className="flex-1"
              onClick={handleUpdateEvent}
              disabled={isUpdating}
            >
              {isUpdating ? <SplitText text="Updating..." /> : "Update"}
            </Button>
          </div>
        </div>
      )}

      {showDurationDialog && (
        <DurationDialog
          selectedDuration={duration}
          onClose={() => setShowDurationDialog(false)}
          onSelect={(selectedDuration) => {
            setDuration(selectedDuration);
            setShowDurationDialog(false);
          }}
        />
      )}

      {showDateRangeDialog && (
        <DateRangeDialog
          selectedDateRange={selectedDateRange}
          onClose={() => setShowDateRangeDialog(false)}
          onSelect={(range) => {
            setSelectedDateRange(range);
            setShowDateRangeDialog(false);
          }}
        />
      )}
    </Layout>
  );
}
