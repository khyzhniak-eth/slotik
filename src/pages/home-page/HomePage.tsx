import AnimatedContainer from "@/components/animation/AnimatedContainer";
import Plus from "@/assets/svg/plus.svg";
import Layout from "@/components/layout/Layout";
import VerificationDialog from "@/components/dialogs/VerificationDialog";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { buttonVariants } from "@/types";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useEvents } from "@/contexts/EventContext";
import { useBookings } from "@/contexts/BookingContext";
import Dialog from "@/components/dialogs/Dialog";
import EventCard from "@/components/card/EventCard";
import BookingCard from "@/components/card/BookingCard";
import EventDetailsDialog from "@/components/dialogs/EventDetailsDialog";
import BookingDetailsDialog from "@/components/dialogs/BookingDetailsDialog";
import type { Event } from "@/api/eventApi";
import type { Booking } from "@/api/bookingApi";

export default function HomePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { events } = useEvents();
  const { bookings } = useBookings();
  const [showLimitedDialog, setShowLimitedDialog] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isEventDetailsOpen, setIsEventDetailsOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isBookingDetailsOpen, setIsBookingDetailsOpen] = useState(false);

  const message = searchParams.get("message");
  const success = searchParams.get("success") === "true";

  const showDialog = message !== null;
  const hasEventCreateAvailable = user?.eventCreateAvailable! > 0;

  const lastTwoEvents = events
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 2);

  const firstBooking = bookings[0];

  const handleAddEventClick = () => {
    if (!hasEventCreateAvailable) {
      setShowLimitedDialog(true);
      return;
    }
    window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
    navigate("/webapp/create-event-range");
  };

  const handleEventClick = (event: Event) => {
    setSelectedEvent(event);
    setIsEventDetailsOpen(true);
  };

  const handleCloseEventDetails = () => {
    setIsEventDetailsOpen(false);
    setSelectedEvent(null);
  };

  const handleEditEvent = () => {
    handleCloseEventDetails();
  };

  const handleDeleteEvent = () => {
    handleCloseEventDetails();
  };

  const handleBookingClick = (booking: Booking) => {
    // Для my-booking открываем диалог
    if (booking.type === "my-booking") {
      setSelectedBooking(booking);
      setIsBookingDetailsOpen(true);
    } else {
      // Для других типов открываем Google Meet ссылку если есть
      if (booking.googleMeetLink) {
        window.Telegram?.WebApp?.openLink(booking.googleMeetLink, {
          try_instant_view: false,
        });
      }
    }
  };

  const handleCloseBookingDetails = () => {
    setIsBookingDetailsOpen(false);
    setSelectedBooking(null);
  };

  const handleEditBooking = () => {
    if (selectedBooking) {
      handleCloseBookingDetails();
      navigate(`/webapp/edit-booking/${selectedBooking.id}`);
    }
  };

  const handleJoinMeet = () => {
    if (selectedBooking?.googleMeetLink) {
      window.Telegram?.WebApp?.openLink(selectedBooking.googleMeetLink, {
        try_instant_view: false,
      });
    }
  };

  return (
    <Layout>
      <AnimatedContainer
        duration={0.15}
        animation="blur"
        className="px-5 -mt-5 "
      >
        <motion.div
          variants={buttonVariants}
          whileTap="tap"
          className="flex items-center justify-end gap-2 mb-4"
          onClick={handleAddEventClick}
        >
          <span className="text-orange text-inter-normal-base">Add event</span>
          <div className="w-10 h-10 bg-[#FE5E2C] rounded-full flex items-center justify-center">
            <img
              src={Plus}
              className="w-5 h-5 rounded-[0.25rem] object-cover block"
            />
          </div>
        </motion.div>

        <div className="flex justify-between items-center mb-8">
          <span className="text-montserrat-semibold-xl text-orange">
            Created events
          </span>
          <motion.button
            className="cursor-pointer text-orange inter-400-underline"
            variants={buttonVariants}
            whileTap="tap"
            onClick={() => {
              window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
              navigate("/webapp/events?tab=created");
            }}
          >
            View all
          </motion.button>
        </div>

        <div className="space-y-6 mb-8">
          {lastTwoEvents.length > 0 ? (
            lastTwoEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onClick={() => handleEventClick(event)}
              />
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-inter-normal-base text-orange/60">
                No events created yet
              </p>
              <p className="text-inter-normal-sm text-orange/40 mt-1">
                Create your first event to get started
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center mb-8">
          <span className="text-montserrat-semibold-xl text-orange">
            My bookings
          </span>
          <motion.button
            className="cursor-pointer text-orange inter-400-underline"
            variants={buttonVariants}
            whileTap="tap"
            onClick={() => {
              window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
              navigate("/webapp/events?tab=calendar");
            }}
          >
            View all
          </motion.button>
        </div>

        <div className="space-y-6 mb-6">
          {firstBooking ? (
            <BookingCard
              booking={firstBooking}
              onClick={() => handleBookingClick(firstBooking)}
            />
          ) : (
            <div className="text-center py-8">
              <p className="text-inter-normal-base text-orange/60">
                No bookings yet
              </p>
              <p className="text-inter-normal-sm text-orange/40 mt-1">
                Book your first event to get started
              </p>
            </div>
          )}
        </div>
      </AnimatedContainer>

      {showDialog && (
        <VerificationDialog
          isSuccess={success}
          title={success ? "Success" : "Error"}
          message={message || ""}
        />
      )}

      {showLimitedDialog && (
        <Dialog
          message={`Event creation limit reached. You can create up to ${
            user?.eventCreateAvailable || 0
          } events with your current plan.`}
          confirmText="Upgrade"
          onClose={() => {
            setShowLimitedDialog(false);
          }}
          onConfirm={async () => {
            setShowLimitedDialog(false);
            navigate("/webapp/subscription");
          }}
        />
      )}

      <EventDetailsDialog
        event={selectedEvent}
        isOpen={isEventDetailsOpen}
        onClose={handleCloseEventDetails}
        onEdit={handleEditEvent}
        onDelete={handleDeleteEvent}
      />

      <BookingDetailsDialog
        booking={selectedBooking}
        isOpen={isBookingDetailsOpen}
        onClose={handleCloseBookingDetails}
        onEdit={handleEditBooking}
        onJoinMeet={handleJoinMeet}
      />
    </Layout>
  );
}
