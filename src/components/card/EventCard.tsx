import OrangeTag from "@/assets/svg/orange-tag.svg";
import OrangeClock from "@/assets/svg/orange-clock.svg";
import { motion } from "framer-motion";
import { buttonVariants } from "@/types";
import type { Event } from "@/api/eventApi";

interface EventCardProps {
  event: Event;
  className?: string;
  onClick?: () => void;
  selectedDate?: Date;
  selectedTime?: string;
}

export default function EventCard({
  event,
  className = "",
  onClick,
  selectedDate,
  selectedTime,
}: EventCardProps) {
  const formatDateRange = () => {
    const start = new Date(event.startDate);
    const end = new Date(event.endDate);

    const formatDate = (date: Date) => {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    };

    return `${formatDate(start)} - ${formatDate(end)}`;
  };

  const formatDuration = () => {
    return `${event.durationMinutes} min`;
  };

  const formatSelectedDateTime = () => {
    // Если нет даты - возвращаем null (показываем диапазон событий)
    if (!selectedDate) return null;

    const formatDate = (date: Date) => {
      return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    };

    // Если есть дата, но нет времени - показываем только дату
    if (!selectedTime) {
      return formatDate(selectedDate);
    }

    // Если есть и дата и время - показываем дату и время
    const formatTime = (isoString: string): string => {
      const date = new Date(isoString);
      return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    };

    const startTime = formatTime(selectedTime);
    const dateStr = formatDate(selectedDate);

    return `${startTime}, ${dateStr}`;
  };

  return (
    <motion.div
      className={`w-full h-[6.875rem] event-card-orange mt-3 relative px-6 py-5 flex flex-col justify-between cursor-pointer ${className}`}
      variants={buttonVariants}
      whileTap="tap"
      onClick={() => {
        window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("medium");
        onClick?.();
      }}
    >
      <div className="absolute -top-[1rem] left-1">
        <img
          src={OrangeTag}
          alt="tag"
          className="w-[2.0625rem] h-[2.0625rem]"
        />
      </div>

      <div className="flex justify-between items-start">
        <h3 className="text-montserrat-semibold-3xl text-orange flex-1 mr-4 truncate">
          {event.name}
        </h3>
        <div className="text-montserrat-semibold-3xl text-orange whitespace-nowrap">
          {event.price === 0 ? "Free" : `$${event.price}`}
        </div>
      </div>

      <div className="flex justify-between items-center text-inter-normal-sm text-orange">
        <div className="flex items-center gap-1">
          <img src={OrangeClock} alt="clock" className="w-5 h-5" />
          <span>{formatDuration()}</span>
        </div>
        <div className="text-right text-inter-normal-sm">
          {formatSelectedDateTime() || ""}
        </div>
      </div>
    </motion.div>
  );
}
