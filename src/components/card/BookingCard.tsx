import BlueTag from "@/assets/svg/blue-tag.svg";
import GreenTag from "@/assets/svg/green-tag.svg";
import LightOrange from "@/assets/svg/light-orange.svg";

import BlueClock from "@/assets/svg/blue-clock.svg";
import GreenClock from "@/assets/svg/green-clock.svg";
import LightOrangeClock from "@/assets/svg/light-orange-clock.svg";

import { motion } from "framer-motion";
import { buttonVariants } from "@/types";
import type { Booking } from "@/api/bookingApi";

interface BookingCardProps {
  booking: Booking;
  className?: string;
  onClick?: () => void;
}

export default function BookingCard({
  booking,
  className = "",
  onClick,
}: BookingCardProps) {
  const getTagSrc = () => {
    switch (booking.type) {
      case "event-booking":
        return LightOrange;
      case "my-booking":
        return BlueTag;
      case "google-booking":
        return GreenTag;
      default:
        return BlueTag;
    }
  };

  const getClockSrc = () => {
    switch (booking.type) {
      case "event-booking":
        return LightOrangeClock;
      case "my-booking":
        return BlueClock;
      case "google-booking":
        return GreenClock;
      default:
        return BlueClock;
    }
  };

  const getCardClass = () => {
    switch (booking.type) {
      case "event-booking":
        return "event-card-light-orange";
      case "my-booking":
        return "event-card-blue";
      case "google-booking":
        return "event-card-green";
      default:
        return "event-card-blue";
    }
  };

  const getTextColor = () => {
    switch (booking.type) {
      case "event-booking":
        return "text-[#F58E3D]";
      case "my-booking":
        return "text-[#6F6BF2]";
      case "google-booking":
        return "text-[#65A8A6]";
      default:
        return "text-[#6F6BF2]";
    }
  };

  const formatDateTime = () => {
    const start = new Date(booking.startDateTime);
    const formatDate = (date: Date) => {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    };
    const formatTime = (date: Date) => {
      return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    };
    return `${formatDate(start)} at ${formatTime(start)}`;
  };

  const formatDuration = () => {
    return `${booking.durationMinutes} min`;
  };

  return (
    <motion.div
      className={`w-full h-[6.875rem] ${getCardClass()} mt-3 relative px-6 py-5 flex flex-col justify-between cursor-pointer ${className}`}
      variants={buttonVariants}
      whileTap="tap"
      onClick={() => {
        window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("medium");
        onClick?.();
      }}
    >
      <div className="absolute -top-[1rem] left-1">
        <img
          src={getTagSrc()}
          alt="tag"
          className="w-[2.0625rem] h-[2.0625rem]"
        />
      </div>

      <div className="flex justify-between items-start">
        <h3
          className={`text-montserrat-semibold-3xl ${getTextColor()} flex-1 mr-4 truncate`}
        >
          {booking.summary || booking.eventName}
        </h3>
        <div
          className={`text-montserrat-semibold-3xl ${getTextColor()} whitespace-nowrap`}
        >
          {booking.price === 0 ? "Free" : `$${booking.price}`}
        </div>
      </div>

      <div
        className={`flex justify-between items-center text-inter-normal-sm ${getTextColor()}`}
      >
        <div className="flex items-center gap-1">
          <img src={getClockSrc()} alt="clock" className="w-5 h-5" />
          <span>{formatDuration()}</span>
        </div>
        <div className="text-right text-inter-normal-sm">
          {formatDateTime()}
        </div>
      </div>
    </motion.div>
  );
}
