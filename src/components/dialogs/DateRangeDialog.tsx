import { useState, useEffect } from "react";
import { type DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";

interface DateRangeDialogProps {
  selectedDateRange: DateRange | undefined;
  onClose?: () => void;
  onSelect?: (dateRange: DateRange | undefined) => void;
}

export default function DateRangeDialog({
  selectedDateRange,
  onClose,
  onSelect,
}: DateRangeDialogProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isEntering, setIsEntering] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [currentDateRange, setCurrentDateRange] = useState<
    DateRange | undefined
  >(selectedDateRange);

  useEffect(() => {
    const timer = setTimeout(() => setIsEntering(true), 10);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isVisible && !isClosing) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isVisible, isClosing]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, 300);
  };

  const handleSelect = () => {
    onSelect?.(currentDateRange);
    handleClose();
  };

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
      return `${formatDate(dateRange.from)} - Select end date`;
    }

    if (dateRange.from.toDateString() === dateRange.to.toDateString()) {
      return `${formatDate(dateRange.from)} (Single day)`;
    }

    return `${formatDate(dateRange.from)} - ${formatDate(dateRange.to)}`;
  };

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 bg-black/40 flex items-center justify-center px-5 z-50 transition-all duration-300 ${
        isEntering && !isClosing ? "opacity-100" : "opacity-0"
      }`}
      onClick={handleClose}
    >
      <div
        className={`bg-white border-orange-sm rounded-[1rem] p-8 max-w-lg w-full text-center transform transition-all duration-300 ease-out ${
          isEntering && !isClosing
            ? "scale-100 opacity-100 translate-y-0"
            : "scale-75 opacity-0 translate-y-8"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-montserrat-semibold-base text-orange mb-6">
          Choose Date Range
        </h2>

        <div className="mb-6">
          <style>{`
            .date-picker-custom {
              font-family: 'Inter', sans-serif;
            }
            .date-picker-custom .rdp-day_selected,
            .date-picker-custom [data-selected="true"],
            .date-picker-custom .rdp-day_range_start,
            .date-picker-custom .rdp-day_range_end {
              background-color: #ff5e2c !important;
              color: white !important;
              font-weight: 600 !important;
              border-radius: 0.5rem !important;
            }
            .date-picker-custom .rdp-day_range_middle {
              background-color: rgba(255, 94, 44, 0.3) !important;
              color: #ff5e2c !important;
              font-weight: 500 !important;
            }
            .date-picker-custom .rdp-range_start {
              background-color: #ff5e2c !important;
              border-radius: 0.5rem 0 0 0.5rem !important;
            }
            .date-picker-custom .rdp-range_end {
              background-color: #ff5e2c !important;
              border-radius: 0 0.5rem 0.5rem 0 !important;
            }
            .date-picker-custom .rdp-range_middle {
              background-color: rgba(255, 94, 44, 0.3) !important;
              border-radius: 0 !important;
            }
            .date-picker-custom .rdp-day_disabled {
              color: #d1d5db !important;
              background-color: transparent !important;
              cursor: not-allowed !important;
              opacity: 0.5 !important;
            }
            .date-picker-custom .rdp-day_today:not(.rdp-day_selected) {
              background-color: rgba(255, 94, 44, 0.1) !important;
              color: #ff5e2c !important;
              font-weight: 600 !important;
            }
            .date-picker-custom .rdp-caption_label {
              font-family: 'Montserrat', sans-serif !important;
              font-weight: 600 !important;
              color: #ff5e2c !important;
            }
          `}</style>
          <div className="date-picker-custom">
            <Calendar
              mode="range"
              defaultMonth={new Date()}
              selected={currentDateRange}
              onSelect={(range) => {
                console.log("Selected range:", range);
                setCurrentDateRange(range);
              }}
              numberOfMonths={1}
              className="rounded-lg border shadow-sm mx-auto"
              disabled={(date) =>
                date < new Date(new Date().setHours(0, 0, 0, 0))
              }
            />
          </div>
        </div>

        <div className="text-inter-medium-sm text-orange mb-6 p-4 bg-orange/5 rounded-lg">
          <div className="text-inter-normal-xs text-gray-600 mb-1">
            Selected Range
          </div>
          <div className="text-inter-semibold-sm">
            {formatDateRange(currentDateRange)}
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={() => {
              window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
              handleClose();
            }}
            className="flex-1 py-3 rounded-[1rem] border-orange-sm text-orange hover:bg-orange/5 transition-all duration-200"
          >
            <span className="text-inter-semibold-sm">Cancel</span>
          </button>

          <button
            onClick={() => {
              window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("medium");
              handleSelect();
            }}
            disabled={!currentDateRange?.from}
            className="flex-1 py-3 rounded-[1rem] bg-orange-gradient text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            <span className="text-inter-semibold-sm">Confirm</span>
          </button>
        </div>
      </div>
    </div>
  );
}
