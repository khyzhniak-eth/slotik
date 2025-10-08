import GoogleCalendar from "@/assets/svg/google-calendar.png";
import Remove from "@/assets/svg/remove.svg";
import { buttonVariants } from "@/types";
import { motion } from "framer-motion";
import { Loader } from "lucide-react";

interface GoogleCalendarCardProps {
  email: string;
  isPrimary?: boolean;
  isLoading?: boolean;
  onDelete?: () => void;
  onPrimary?: () => void;
}

export default function GoogleCalendarCard({
  email,
  isPrimary = false,
  isLoading = false,
  onDelete,
  onPrimary,
}: GoogleCalendarCardProps) {
  const cardClass = isPrimary
    ? "primary-google-calendar-card"
    : "google-calendar-card";

  return (
    <motion.div
      variants={buttonVariants}
      whileTap="tap"
      className={`cursor-pointer w-full h-[4.135rem] relative ${cardClass} p-4 flex items-center justify-between`}
      onClick={() => {
        if (!isPrimary) {
          window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
          onPrimary?.();
        }
      }}
    >
      <div className="flex items-center gap-3">
        <img
          src={GoogleCalendar}
          alt="Google Calendar"
          className="w-[1.5rem] h-[1.5rem]"
        />
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-orange text-inter-medium-sm-v2">Google</span>
            {isLoading && (
              <Loader className="w-4 h-4 text-orange animate-spin" />
            )}
          </div>
          <span className="text-orange text-inter-normal-sm">{email}</span>
        </div>
      </div>

      <motion.button
        variants={buttonVariants}
        whileTap="tap"
        className="flex items-center justify-center"
        onClick={() => {
          window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
          onDelete?.();
        }}
      >
        <img
          src={Remove}
          alt="Remove"
          className="w-[1.75rem] h-[1.75rem] rounded-[0.175rem] "
        />
      </motion.button>
    </motion.div>
  );
}
