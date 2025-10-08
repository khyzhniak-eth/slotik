import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Check, X } from "lucide-react";
import { authApi } from "@/api/authApi";
import Loader from "@/components/loader/DefaultLoader";
import { Button } from "@/components/ui/Button-custom";
import AnimatedContainer from "@/components/animation/AnimatedContainer";
import { createTelegramRedirectUrl } from "@/utils/TelegramDirectLinks";
import type { directLinkData } from "@/types";
export default function AuthVerificationPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [message, setMessage] = useState<string>("");
  const [isFirst, setIsFirst] = useState<boolean>(true);
  const [countdown, setCountdown] = useState<number>(5);

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get("code");
      const state = searchParams.get("state");

      if (!code || !state) {
        setStatus("error");
        setMessage("Missing authorization parameters");
        return;
      }

      try {
        const response = await authApi.handleOAuthCallback(code, state);

        if (response.error) {
          console.error("OAuth callback failed:", response);
          setStatus("error");
          setMessage(response.message || "Authorization failed");
          return;
        }

        setIsFirst(response.data?.isFirstAccount || false);

        console.log("Email from response:", response.data?.email);
        console.log("Full response data:", response.data);

        setStatus("success");
        setMessage(`Calendar ${response.data?.email} connected successfully!`);
      } catch (error) {
        console.error("OAuth callback error:", error);
        setStatus("error");
        setMessage("Network error occurred");
      }
    };

    handleCallback();
  }, [searchParams]);

  useEffect(() => {
    if (status === "success" || status === "error") {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            const redirectData: directLinkData = {
              type: isFirst ? "auth" : "calendars",
              message: message,
              success: status === "success",
            };
            const telegramRedirectUrl = createTelegramRedirectUrl(redirectData);
            window.location.href = telegramRedirectUrl;
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [status, message]);

  if (status === "loading") {
    return <Loader />;
  }

  return (
    <div className="fixed inset-0 bg-white flex items-center justify-center p-5">
      <AnimatedContainer animation="fadeIn" className="text-center max-w-md">
        {status === "success" ? (
          <>
            <div className="w-28 h-28 bg-orange rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-16 h-16 text-white" />
            </div>
            <h1 className="text-montserrat-semibold-2xl text-orange mb-2">
              Success
            </h1>
          </>
        ) : (
          <>
            <div className="w-28 h-28 bg-orange-gradient rounded-full flex items-center justify-center mx-auto mb-4">
              <X className="w-16 h-16 text-white" />
            </div>
            <h1 className="text-montserrat-semibold-2xl text-orange mb-2">
              Error
            </h1>
          </>
        )}
        <p className="text-inter-normal-base text-gray mb-4">{message}</p>
      </AnimatedContainer>

      {status === "success" && (
        <Button
          variant="filled"
          className="px-18 absolute bottom-42 left-1/2 transform -translate-x-1/2"
          onClick={() => {
            const successData: directLinkData = {
              type: isFirst ? "auth" : "calendars",
              message: message,
              success: true,
            };

            const telegramRedirectUrl = createTelegramRedirectUrl(successData);

            window.location.href = telegramRedirectUrl;
          }}
        >
          Return to Telegram ({countdown}s)
        </Button>
      )}

      {status === "error" && (
        <Button
          variant="filled"
          className="px-18 absolute bottom-42 left-1/2 transform -translate-x-1/2"
          onClick={() => {
            const errorData: directLinkData = {
              type: isFirst ? "auth" : "calendars",
              message: message,
              success: false,
            };
            const telegramRedirectUrl = createTelegramRedirectUrl(errorData);
            window.location.href = telegramRedirectUrl;
          }}
        >
          Return to Telegram ({countdown}s)
        </Button>
      )}
    </div>
  );
}
