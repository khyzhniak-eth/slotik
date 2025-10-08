import type { directLinkData } from "@/types";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export const useTelegramWebApp = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (typeof window !== "undefined" && window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.disableVerticalSwipes();

      const startParam = tg.initDataUnsafe?.start_param;
      if (startParam) {
        try {
          const decodedParam: directLinkData = JSON.parse(atob(startParam));

          const type = decodedParam.type;
          const message: string = decodedParam.message || "";
          const success: boolean = decodedParam.success || false;
          const type_payment = decodedParam.type_payment || "";
          const eventId = decodedParam.eventId || "";
          const bookingId = decodedParam.bookingId || "";

          switch (type) {
            case "auth":
              navigate(
                "/webapp/home?message=" +
                  encodeURIComponent(message) +
                  "&success=" +
                  success
              );
              break;

            case "calendars":
              navigate(
                "/webapp/calendars?message=" +
                  encodeURIComponent(message) +
                  "&success=" +
                  success
              );
              break;

            case "profile":
              navigate(
                "/webapp/profile?message=" +
                  encodeURIComponent(message) +
                  "&success=" +
                  success
              );
              break;
            case "payment":
              if (type_payment === "SUBSCRIPTION") {
                navigate(
                  "/webapp/subscription?message=" +
                    encodeURIComponent(message) +
                    "&success=" +
                    success
                );
              } else if (type_payment === "BOOKING" && bookingId) {
                navigate(`/webapp/booking-success?id=${bookingId}`);
              }
              break;
            case "booking":
              if (eventId) {
                navigate(`/webapp/event-booking/${eventId}`);
              }
              break;
          }

          if (tg.initDataUnsafe) {
            tg.initDataUnsafe.start_param = undefined;
          }
        } catch (error) {
          console.error("Failed to parse start param:", error);
        }
      }

      const isMobile = tg.platform === "android" || tg.platform === "ios";

      if (isMobile) {
        tg.requestFullscreen();
      } else {
        tg.expand();
      }
    }
  }, [navigate]);

  return {
    isAvailable:
      typeof window !== "undefined" &&
      window.Telegram &&
      window.Telegram.WebApp &&
      window.Telegram.WebApp.initData,
    webApp: typeof window !== "undefined" ? window.Telegram?.WebApp : null,
  };
};
