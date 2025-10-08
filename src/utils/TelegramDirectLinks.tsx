import type { directLinkData } from "@/types";

const TELEGRAM_BOT_SEND_URL = import.meta.env.VITE_TELEGRAM_BOT_SEND_URL;

export const createTelegramRedirectUrl = (data: directLinkData) => {
  const base64Data = btoa(JSON.stringify(data));
  return `${TELEGRAM_BOT_SEND_URL}/slotik&startapp=${base64Data}`;
};

export const getBookingLinkForEvent = (eventId: string) => {
  const data: directLinkData = {
    type: "booking",
    eventId: eventId,
  };

  return createTelegramRedirectUrl(data);
};
