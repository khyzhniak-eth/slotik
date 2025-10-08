import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../ui/Button-custom";
import ConfirmationDialog from "./ConfirmationDialog";
import SplitText from "../animation/SplitText";
import { eventApi } from "@/api/eventApi";
import { useAuth } from "@/contexts/AuthContext";
import { useEvents } from "@/contexts/EventContext";
import { toast } from "sonner";
import OrangeClock from "@/assets/svg/orange-clock.svg";
import LinkLogo from "@/assets/svg/link-logo.svg";
import type { Event } from "@/api/eventApi";
import { getBookingLinkForEvent } from "@/utils/TelegramDirectLinks";

interface EventDetailsDialogProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function EventDetailsDialog({
  event,
  isOpen,
  onClose,
  onEdit,
  onDelete,
}: EventDetailsDialogProps) {
  const [isVisible, setIsVisible] = useState(isOpen);
  const [isEntering, setIsEntering] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { user, refetchUser } = useAuth();
  const { refetchEvents } = useEvents();
  const navigate = useNavigate();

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

  if (!event || !isVisible) return null;

  const formatDateRange = () => {
    const start = new Date(event.startDate);
    const end = new Date(event.endDate);

    const formatDate = (date: Date) => {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    };

    return `${formatDate(start)} - ${formatDate(end)}`;
  };

  const formatDuration = () => {
    return `${event.durationMinutes} min`;
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, 300);
  };

  const handleEdit = () => {
    if (event) {
      navigate(`/webapp/edit-event/${event.id}`);
      handleClose();
    }
    onEdit?.();
  };

  const handleDeleteClick = () => {
    setShowDeleteConfirmation(true);
  };

  const handleConfirmDelete = async () => {
    if (!event || !user?.telegramId) return;

    try {
      setIsDeleting(true);
      const response = await eventApi.deleteEvent(event.id, user.telegramId);

      if (response.error) {
        throw new Error(response.message);
      }

      // Refetch events and user data to update the lists and limits
      await Promise.all([refetchEvents(), refetchUser()]);

      // Call parent's onDelete callback if provided
      onDelete?.();

      // Close the dialog first
      handleClose();

      // Show success toast and haptic feedback only after dialog is closed
      setTimeout(() => {
        toast.success("Event deleted successfully");
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred(
          "success"
        );
      }, 350); // Wait for dialog close animation (300ms) + small buffer
    } catch (error) {
      console.error("Error deleting event:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to delete event"
      );
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
    } finally {
      setIsDeleting(false);
    }
  };

  const copyEventLink = async () => {
    const eventLink = getBookingLinkForEvent(event.id);
    try {
      await navigator.clipboard.writeText(eventLink);
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("success");
      toast.success("Link copied to clipboard!");
    } catch (error) {
      console.error("Failed to copy link:", error);
      toast.error("Failed to copy link");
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
            Event details
          </h2>
        </div>

        <div className="mb-6">
          <div className="mb-4">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-montserrat-semibold-3xl text-orange flex-1 pr-4">
                {event.name}
              </h3>
              <div className="flex items-center gap-1 text-inter-normal-base text-orange shrink-0">
                <img src={OrangeClock} alt="clock" className="w-5 h-5" />
                <span>{formatDuration()}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 text-inter-normal-base text-orange mb-4">
            <img src={OrangeClock} alt="clock" className="w-5 h-5" />
            <span>{formatDateRange()}</span>
          </div>

          <div className="flex justify-between items-center text-inter-normal-base text-orange">
            <button
              onClick={copyEventLink}
              className="text-orange underline cursor-pointer flex items-center gap-1"
            >
              <img src={LinkLogo} alt="link" className="w-5 h-5" />
              Copy link
            </button>
            <div className="text-right">
              Price: {event.price === 0 ? "Free" : `$${event.price}`}
            </div>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-montserrat-semibold-xl text-orange mb-4">
            Description
          </h3>
          <p className="text-inter-normal-base text-orange">
            {event.comment || "No description provided."}
          </p>
        </div>

        <div className="flex gap-4">
          <Button
            variant="outlined"
            onClick={handleDeleteClick}
            className="w-full"
            disabled={isDeleting}
          >
            {isDeleting ? (
              <SplitText
                text="Deleting..."
                className="text-current"
                delay={50}
                duration={0.5}
                ease="power2.out"
                splitType="chars"
                from={{ opacity: 0, scale: 0.5 }}
                to={{ opacity: 1, scale: 1 }}
                repeat={true}
                tag="span"
              />
            ) : (
              "Delete"
            )}
          </Button>
          <Button variant="filled" onClick={handleEdit} className="w-full">
            Edit
          </Button>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={showDeleteConfirmation}
        onClose={() => setShowDeleteConfirmation(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Event"
        message="Are you sure you want to delete this event? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
}
