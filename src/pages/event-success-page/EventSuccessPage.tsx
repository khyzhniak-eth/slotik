import AnimatedContainer from "@/components/animation/AnimatedContainer";
import SuccessLogo from "@/assets/svg/success-logo.svg";
import { Button } from "@/components/ui/Button-custom";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import EventCard from "@/components/card/EventCard";
import type { Event } from "@/api/eventApi";
import { getBookingLinkForEvent } from "@/utils/TelegramDirectLinks";

export default function EventSuccessPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isCopied, setIsCopied] = useState(false);

  const eventName = searchParams.get("name") || "Event";
  const price = searchParams.get("price") || "0";
  const duration = searchParams.get("duration") || "30";
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");
  const eventId = searchParams.get("id") || "temp-id";
  const eventLink = getBookingLinkForEvent(eventId);

  const event: Event = {
    id: searchParams.get("id") || "temp-id",
    name: eventName,
    startDate: startDate || new Date().toISOString(),
    endDate: endDate || new Date().toISOString(),
    durationMinutes: parseInt(duration.replace(" min", "")),
    price: parseFloat(price),
    comment: searchParams.get("comment") || "",
    calendarId: searchParams.get("calendarId") || "temp-calendar",
    telegramId: parseInt(searchParams.get("telegramId") || "0"),
    createdAt: searchParams.get("createdAt") || new Date().toISOString(),
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(eventLink);
      setIsCopied(true);
      window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
      toast.success("Link copied to clipboard!");

      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy link:", error);
      toast.error("Failed to copy link");
    }
  };

  const handleGoBack = () => {
    navigate("/webapp/home");
  };

  return (
    <div className="min-h-screen flex items-center justify-center overflow-y-auto">
      <AnimatedContainer
        duration={0.3}
        animation="blur"
        className="px-5 py-8 w-full flex flex-col items-center"
      >
        {/* Success Message */}
        <div className="text-center mb-8">
          <h1 className="text-montserrat-semibold-2xl text-orange mb-2">
            Event successfully created!
          </h1>
          <p className="text-[#B4B4B4] text-montserrat-normal-base px-10">
            Your event has been set up and is ready to share.
          </p>
        </div>

        {/* Success Icon */}
        <img
          src={SuccessLogo}
          alt="User Avatar"
          className="w-32 h-32 rounded-[0.25rem] object-cover block mb-8"
        />

        {/* Link Section */}
        <div className="w-full mb-8">
          <div className="relative mb-2">
            <div className="flex items-center bg-white border-[1px] border-[#FD612D] rounded-[1rem] overflow-hidden">
              <input
                type="text"
                value={eventLink}
                readOnly
                className="flex-1 bg-transparent px-4 py-3 text-montserrat-normal-base text-[#FE612D] border-0 outline-0 focus:outline-0"
                placeholder="Event link"
              />
              <button
                onClick={handleCopyLink}
                disabled={isCopied}
                className="bg-[#FD612D] rounded-l-[1rem] text-white px-8 py-3 text-montserrat-normal-base font-medium border-0"
              >
                {isCopied ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>
          <p className="text-montserrat-normal-sm text-[#B7B7BA] text-center">
            Copy and paste your meeting link into a message
          </p>
        </div>

        <EventCard event={event} className="mb-8" />

        <Button
          variant="outlined"
          onClick={handleGoBack}
          className="w-full max-w-sm"
        >
          Go back
        </Button>
      </AnimatedContainer>
    </div>
  );
}
