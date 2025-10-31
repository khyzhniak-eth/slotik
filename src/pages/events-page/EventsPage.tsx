import AnimatedContainer from "@/components/animation/AnimatedContainer";
import Layout from "@/components/layout/Layout";
import TabSelector from "@/components/ui/TabSelector";
import EventList from "@/components/event-list/EventList";
import BookedList from "@/components/booked-list/BookedList";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { buttonVariants } from "@/types";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Dialog from "@/components/dialogs/Dialog";
import EventDetailsDialog from "@/components/dialogs/EventDetailsDialog";
import BookingDetailsDialog from "@/components/dialogs/BookingDetailsDialog";
import type { Event } from "@/api/eventApi";
import type { Booking } from "@/api/bookingApi";
import Plus from "@/assets/svg/plus.svg";

export default function EventsPage() {
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get("tab") as
    | "created"
    | "calendar"
    | "bookings"
    | null;
  const [activeTab, setActiveTab] = useState<
    "created" | "calendar" | "bookings"
  >(tabParam || "created");
  const [showLimitedDialog, setShowLimitedDialog] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isEventDetailsOpen, setIsEventDetailsOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isBookingDetailsOpen, setIsBookingDetailsOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const isMobile =
    window.Telegram?.WebApp?.platform === "android" ||
    window.Telegram?.WebApp?.platform === "ios";

  const hasEventCreateAvailable = user?.eventCreateAvailable! > 0;

  useEffect(() => {
    if (
      tabParam &&
      (tabParam === "created" ||
        tabParam === "calendar" ||
        tabParam === "bookings")
    ) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const tabs = [
    { id: "created", label: "Created events" },
    { id: "calendar", label: "Calendar events" },
  ];

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId as "created" | "calendar" | "bookings");
  };

  const handleAddEventClick = () => {
    if (!hasEventCreateAvailable) {
      setShowLimitedDialog(true);
      return;
    }
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("medium");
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
    // TODO: Implement edit functionality
    console.log("Edit event:", selectedEvent);
    handleCloseEventDetails();
  };

  const handleDeleteEvent = () => {
    // TODO: Implement delete functionality
    console.log("Delete event:", selectedEvent);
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

  const customHeader = (
    <>
      <div className={`bg-white  ${isMobile ? "pt-32" : "pt-12"}`} />
      <div className=" relative w-full h-[3.75rem] bg-header flex items-center px-5 ">
        <TabSelector
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
      </div>
    </>
  );

  return (
    <Layout customHeader={customHeader}>
      <AnimatedContainer duration={0.25} animation="fadeIn" className="px-5">
        {activeTab === "created" && (
          <motion.div
            variants={buttonVariants}
            whileTap="tap"
            className="flex items-center justify-end gap-2 mb-4 -mt-5"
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
        )}
        {activeTab === "created" && (
          <div>
            <EventList
              emptyMessage="You haven't created any events yet"
              onEventClick={handleEventClick}
            />
          </div>
        )}
        {activeTab === "calendar" && (
          <div>
            <BookedList
              emptyMessage="You haven't made any bookings yet"
              onBookingClick={handleBookingClick}
            />
          </div>
        )}
      </AnimatedContainer>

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
