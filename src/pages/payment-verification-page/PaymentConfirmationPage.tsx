import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Check, X } from "lucide-react";
import { phantomApi } from "@/api/phantomApi";
import Loader from "@/components/loader/DefaultLoader";
import { Button } from "@/components/ui/Button-custom";
import AnimatedContainer from "@/components/animation/AnimatedContainer";
import { createTelegramRedirectUrl } from "@/utils/TelegramDirectLinks";
import type { directLinkData } from "@/types";

export default function PaymentConfirmationPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [message, setMessage] = useState<string>("");
  const [countdown, setCountdown] = useState<number>(5);
  const [paymentType, setPaymentType] = useState<string>("");
  const [bookingId, setBookingId] = useState<string>("");

  useEffect(() => {
    const handlePaymentCallback = async () => {
      const paymentId = searchParams.get("paymentId");
      const data = searchParams.get("data");
      const nonce = searchParams.get("nonce");

      if (!paymentId) {
        setStatus("error");
        setMessage("Missing paymentId parameter");
        return;
      }

      try {
        const response = await phantomApi.handleTransaction({
          paymentId,
          data: data || "",
          nonce: nonce || "",
        });

        if (response.error) {
          console.error("Payment verification failed:", response);
          setStatus("error");
          setMessage(response.message || "Payment verification failed");
          return;
        }

        console.log("Payment verification response:", response.data);

        if (response.data && response.data.status === "COMPLETED") {
          setStatus("success");
          setMessage(
            "Payment completed successfully! Your subscription has been activated."
          );
        } else {
          setStatus("error");
          setMessage("Payment was not completed successfully");
        }
        setPaymentType(response.data?.type || "");
        setBookingId(response.data?.bookingId || "");
        
      } catch (error) {
        console.error("Payment verification error:", error);
        setStatus("error");
        setMessage("Network error occurred during payment verification");
      }
    };

    handlePaymentCallback();
  }, [searchParams]);

  useEffect(() => {
    if (status === "success" || status === "error") {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            const redirectData: directLinkData = {
              type: "payment",
              message: message,
              type_payment: paymentType,
              success: status === "success",
              bookingId: bookingId,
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
              Payment Successful
            </h1>
          </>
        ) : (
          <>
            <div className="w-28 h-28 bg-orange-gradient rounded-full flex items-center justify-center mx-auto mb-4">
              <X className="w-16 h-16 text-white" />
            </div>
            <h1 className="text-montserrat-semibold-2xl text-orange mb-2">
              Payment Failed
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
              type: "payment",
              message: message,
              type_payment: paymentType,
              success: true,
              bookingId: bookingId,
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
              type: "payment",
              message: message,
              type_payment: paymentType,
              success: false,
              bookingId: bookingId,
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
