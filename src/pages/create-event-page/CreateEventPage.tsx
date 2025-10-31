import AnimatedContainer from "@/components/animation/AnimatedContainer";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/Button-custom";
import { useState } from "react";
import { ChevronDown, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { type DateRange } from "react-day-picker";
import DurationDialog from "@/components/dialogs/DurationDialog";
import DateRangeDialog from "@/components/dialogs/DateRangeDialog";
import { eventApi, type CreateEventRequest } from "@/api/eventApi";
import { useAuth } from "@/contexts/AuthContext";
import { useEvents } from "@/contexts/EventContext";
import { toast } from "@/hooks/use-toast";
import SplitText from "@/components/animation/SplitText";
import EventTypeDialog from "@/components/dialogs/EventTypeDialog";
import Dialog from "@/components/dialogs/Dialog";

export default function CreateEventPage() {
  const navigate = useNavigate();
  const { user, refetchUser } = useAuth();
  const { refetchEvents } = useEvents();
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
  const [showEventTypeDialog, setShowEventTypeDialog] = useState(true);
  const [showWalletDialog, setShowWalletDialog] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isPaidEvent, setIsPaidEvent] = useState<boolean | null>(null);

  const isMobile =
    window.Telegram?.WebApp?.platform === "android" ||
    window.Telegram?.WebApp?.platform === "ios";

  const isWalletConnected = user?.wallet?.publicKey !== null;

  const formatDateRange = (dateRange: DateRange | undefined) => {
    if (!dateRange?.from) return "Select dates";

    const formatDate = (date: Date) => {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    };

    if (!dateRange.to) {
      return formatDate(dateRange.from);
    }

    return `${formatDate(dateRange.from)} - ${formatDate(dateRange.to)}`;
  };

  const handleConnectWallet = async () => {
    setShowWalletDialog(false);
    navigate("/webapp/profile?wallet=connect");
  };

  const handleCreateEvent = async () => {
    const requiredFields =
      !eventName || !selectedDateRange?.from || !selectedDateRange?.to;
    const requiredPaidFields = isPaidEvent && !price;

    if (requiredFields || requiredPaidFields) {
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
      toast.error("Please fill in all required fields");
      return;
    }

    if (!user) {
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
      toast.error("Please login first");
      return;
    }

    setIsCreating(true);

    try {
      const durationMinutes = parseInt(duration.replace(" min", ""));

      const formatDate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
      };

      const startDate = `${formatDate(selectedDateRange.from!)}T00:00:00`;
      const endDate = `${formatDate(selectedDateRange.to!)}T23:59:59.999`;

      const primaryCalendar = user?.googleAccounts?.find(
        (account) => account.isPrimary
      );

      if (!primaryCalendar) {
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
        toast.error("No primary calendar found");
        return;
      }

      const receiverPublicKey = user?.wallet?.publicKey;

      if (isPaidEvent && !receiverPublicKey) {
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
        toast.error("Wallet not connected");
        return;
      }

      const calendarId = primaryCalendar.id;

      const eventData: CreateEventRequest = {
        name: eventName,
        startDate,
        endDate,
        durationMinutes,
        receiverPublicKey: receiverPublicKey || "",
        price: isPaidEvent ? parseFloat(price) : 0,
        comment: description,
        calendarId,
        telegramId:
          Number(window.Telegram?.WebApp?.initDataUnsafe?.user?.id) ||
          782780239,
      };

      const response = await eventApi.createEvent(eventData);

      if (response.error) {
        throw new Error(response.message);
      }

      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("success");

      await Promise.all([refetchUser(), refetchEvents()]);

      const successParams = new URLSearchParams({
        id: response.data?.id || "temp-id",
        name: eventName,
        price: isPaidEvent ? price : "0",
        duration: duration,
        startDate: startDate,
        endDate: endDate,
        comment: description,
        calendarId: calendarId,
        telegramId: eventData.telegramId.toString(),
        createdAt: response.data?.createdAt || new Date().toISOString(),
        link:
          `${window.location.origin}/event/${response.data?.id}` ||
          window.location.origin,
      });

      navigate(`/webapp/event-success?${successParams.toString()}`);
    } catch (error) {
      console.error("Error creating event:", error);
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
      toast.error("Failed to create event. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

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
            Create event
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
              onClick={() => navigate(-1)}
            >
              Back
            </Button>
            <Button
              variant="filled"
              className="flex-1"
              onClick={handleCreateEvent}
              disabled={isCreating}
            >
              {isCreating ? <SplitText text="Creating..." /> : "Create"}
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
          onSelect={(dateRange) => {
            setSelectedDateRange(dateRange);
            setShowDateRangeDialog(false);
          }}
        />
      )}

      {showEventTypeDialog && (
        <EventTypeDialog
          onClose={() => {
            setShowEventTypeDialog(false);
            navigate(-1);
          }}
          onSelect={(isPaid) => {
            setShowEventTypeDialog(false);
            if (isPaid && !isWalletConnected) {
              setShowWalletDialog(true);
              return;
            }
            setIsPaidEvent(isPaid);
          }}
        />
      )}

      {showWalletDialog && (
        <Dialog
          message="Connect your Phantom wallet to receive payments for calls and make app purchases."
          confirmText="Connect"
          onConfirm={handleConnectWallet}
          onClose={() => setShowWalletDialog(false)}
        />
      )}
    </Layout>
  );
}
