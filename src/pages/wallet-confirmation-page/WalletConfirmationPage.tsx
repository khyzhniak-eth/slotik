import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Check, X } from "lucide-react";
import { phantomApi } from "@/api/phantomApi";
import Loader from "@/components/loader/DefaultLoader";
import { Button } from "@/components/ui/Button-custom";
import AnimatedContainer from "@/components/animation/AnimatedContainer";
import { createTelegramRedirectUrl } from "@/utils/TelegramDirectLinks";
import type { directLinkData } from "@/types";

export default function WalletConfirmationPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [message, setMessage] = useState<string>("");
  const [countdown, setCountdown] = useState<number>(5);

  useEffect(() => {
    const handleWalletCallback = async () => {
      const data = searchParams.get("data");
      const nonce = searchParams.get("nonce");
      const phantomEncryptionPublicKey = searchParams.get(
        "phantom_encryption_public_key"
      );
      const uid = searchParams.get("uid");

      if (!uid) {
        setStatus("error");
        setMessage("Missing uid parameter");
        return;
      }

      try {
        const response = await phantomApi.handleConnect({
          uid,
          data: data || "",
          nonce: nonce || "",
          phantom_encryption_public_key: phantomEncryptionPublicKey || "",
        });

        if (response.error) {
          console.error("Wallet connection failed:", response);
          setStatus("error");
          setMessage(response.message || "Wallet connection failed");
          return;
        }

        console.log("Wallet connected successfully:", response.data);

        setStatus("success");
        setMessage("Phantom wallet connected successfully!");
      } catch (error) {
        console.error("Wallet connection error:", error);
        setStatus("error");
        setMessage("Network error occurred");
      }
    };

    handleWalletCallback();
  }, [searchParams]);

  useEffect(() => {
    if (status === "success" || status === "error") {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            const redirectData: directLinkData = {
              type: "profile",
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
              Wallet Connected
            </h1>
          </>
        ) : (
          <>
            <div className="w-28 h-28 bg-orange-gradient rounded-full flex items-center justify-center mx-auto mb-4">
              <X className="w-16 h-16 text-white" />
            </div>
            <h1 className="text-montserrat-semibold-2xl text-orange mb-2">
              Connection Failed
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
              type: "profile",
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
              type: "profile",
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
