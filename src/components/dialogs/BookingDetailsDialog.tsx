import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button-custom";
import type { Booking } from "@/api/bookingApi";
import OrangeClock from "@/assets/svg/orange-clock.svg";
import LinkLogo from "@/assets/svg/link-logo.svg";
import { toast } from "sonner";

interface BookingDetailsDialogProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
  onJoinMeet: () => void;
}

export default function BookingDetailsDialog({
  booking,
  isOpen,
  onClose,
  onEdit,
  onJoinMeet,
}: BookingDetailsDialogProps) {
  const [isVisible, setIsVisible] = useState(isOpen);
  const [isEntering, setIsEntering] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      setIsClosing(false);
      const timer = setTimeout(() => setIsEntering(true), 10);
      window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("medium");
      return () => clearTimeout(timer);
    } else {
      setIsEntering(false);
    }
  }, [isOpen]);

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

  if (!booking || !isVisible) return null;

  const formatDateTime = (dateTime: string) => {
    const date = new Date(dateTime);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const formatDuration = (minutes: number) => {
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
    }
    return `${minutes}min`;
  };

  const formatGuestEmails = (guestEmail: string) => {
    // Remove brackets if present and split by comma
    let emails = guestEmail;
    
    // Remove [ and ] if they exist
    if (emails.startsWith('[') && emails.endsWith(']')) {
      emails = emails.slice(1, -1);
    }
    
    // Split by comma and clean up
    return emails
      .split(',')
      .map(email => email.trim())
      .filter(email => email !== '')
      .join(', ');
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, 300);
  };

  const copyMeetLink = async () => {
    if (booking.googleMeetLink) {
      try {
        await navigator.clipboard.writeText(booking.googleMeetLink);
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("success");
        toast.success("Link copied to clipboard!");
      } catch (error) {
        console.error("Failed to copy link:", error);
        toast.error("Failed to copy link");
      }
    }
  };

  return (
    <div
      className={`fixed inset-0 bg-black/40 flex items-center justify-center px-5 z-50 transition-all duration-300 ${
        isEntering && !isClosing ? "opacity-100" : "opacity-0"
      }`}
      onClick={handleClose}
    >
      <div
        className={`bg-white border-orange-sm rounded-[1rem] p-6 max-w-md w-full max-h-[80vh] overflow-y-auto transform transition-all duration-300 ease-out ${
          isEntering && !isClosing
            ? "scale-100 opacity-100 translate-y-0"
            : "scale-75 opacity-0 translate-y-8"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6">
          <h2 className="text-montserrat-semibold-xl text-orange">
            Booking details
          </h2>
        </div>

        <div className="mb-6">
          <div className="mb-4">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-montserrat-semibold-3xl text-orange flex-1 pr-4">
                {booking.summary || booking.eventName}
              </h3>
              <div className="flex items-center gap-1 text-inter-normal-base text-orange shrink-0">
                <img src={OrangeClock} alt="clock" className="w-5 h-5" />
                <span>{formatDuration(booking.durationMinutes)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 text-inter-normal-base text-orange mb-4">
            <img src={OrangeClock} alt="clock" className="w-5 h-5" />
            <span>{formatDateTime(booking.startDateTime)}</span>
          </div>

          <div className="flex justify-between items-center text-inter-normal-base text-orange mb-4">
            {booking.googleMeetLink && (
              <button
                onClick={copyMeetLink}
                className="text-orange underline cursor-pointer flex items-center gap-1"
              >
                <img src={LinkLogo} alt="link" className="w-5 h-5" />
                Copy link
              </button>
            )}
            <div className={`${booking.googleMeetLink ? 'text-right' : 'ml-auto'}`}>
              {booking.price === 0 ? "Free" : `$${booking.price}`}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <h4 className="text-inter-normal-sm text-[#B7B7BA] mb-1">
                Your Email
              </h4>
              <p className="text-inter-normal-base text-orange">
                {booking.userEmail}
              </p>
            </div>

            {booking.guestEmail && (
              <div>
                <h4 className="text-inter-normal-sm text-[#B7B7BA] mb-1">
                  Attendees
                </h4>
                <p className="text-inter-normal-base text-orange">
                  {formatGuestEmails(booking.guestEmail)}
                </p>
              </div>
            )}
          </div>
        </div>

        {booking.comment && (
          <div className="mb-8">
            <h3 className="text-montserrat-semibold-xl text-orange mb-4">
              Notes
            </h3>
            <p className="text-inter-normal-base text-orange">
              {booking.comment}
            </p>
          </div>
        )}

        <div className="flex gap-4">
          {booking.googleMeetLink && (
            <Button
              variant="outlined"
              onClick={onJoinMeet}
              className="w-full"
            >
              Join Meet
            </Button>
          )}
          <Button
            variant="filled"
            onClick={onEdit}
            className="w-full"
          >
            Edit
          </Button>
        </div>
      </div>
    </div>
  );
}

