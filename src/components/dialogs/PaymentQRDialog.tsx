import { Button } from "../ui/Button-custom";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import QRCode from "react-qr-code";
import { phantomApi } from "@/api/phantomApi";

interface PaymentQRDialogProps {
  qrLink: string;
  paymentId: string;
  onClose?: () => void;
  onPaymentSuccess?: (paymentData?: any) => void;
  refetchUser?: () => Promise<void>;
}

export default function PaymentQRDialog({
  qrLink,
  paymentId,
  onClose,
  onPaymentSuccess,
  refetchUser,
}: PaymentQRDialogProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isEntering, setIsEntering] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsEntering(true), 10);
    window.Telegram.WebApp.HapticFeedback.impactOccurred("light");
    return () => clearTimeout(timer);
  }, []);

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

  useEffect(() => {
    if (isClosing || !paymentId) return;

    const checkPaymentStatus = async () => {
      try {
        const response = await phantomApi.getTransaction(paymentId);

        if (response.error || !response.data) {
          return;
        }

        const transaction = response.data;

        if (transaction.status === "COMPLETED") {
          handleClose();
          setTimeout(async () => {
            toast.success("Payment completed successfully!");
            if (refetchUser) {
              await refetchUser();
            }
            onPaymentSuccess?.(transaction);
          }, 300);
        } else if (transaction.status === "CANCELLED") {
          handleClose();
          setTimeout(() => {
            toast.error("Payment failed or was cancelled");
          }, 300);
        }
      } catch (error) {
        console.error("Error checking payment status:", error);
      }
    };

    checkPaymentStatus();
    const interval = setInterval(checkPaymentStatus, 1000);

    return () => clearInterval(interval);
  }, [isClosing, paymentId, onPaymentSuccess, refetchUser]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, 300);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(qrLink);
    toast.success("Link copied to clipboard");
    window.Telegram.WebApp.HapticFeedback.impactOccurred("light");
  };

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 bg-black/40 flex items-center justify-center px-5 z-50 transition-all duration-300 ${
        isEntering && !isClosing ? "opacity-100" : "opacity-0"
      }`}
      onClick={handleClose}
    >
      <div
        className={`bg-white border-orange-sm rounded-[1rem] p-8 max-w-sm w-full text-center transform transition-all duration-300 ease-out ${
          isEntering && !isClosing
            ? "scale-100 opacity-100 translate-y-0"
            : "scale-75 opacity-0 translate-y-8"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-montserrat-semibold-xl text-orange mb-2">
          Complete Payment
        </h3>
        <p className="text-[#7F7B7B] text-montserrat-normal-base mb-6">
          Scan this QR code with your Phantom wallet app to complete the payment
        </p>

        <div className="bg-white p-4 rounded-xl border-2 border-[#D9D9D9] mb-6">
          <QRCode
            size={200}
            value={qrLink}
            style={{ height: "auto", maxWidth: "100%", width: "100%" }}
          />
        </div>

        <div className="flex gap-3">
          <Button variant="outlined" onClick={handleClose} className="flex-1">
            Close
          </Button>
          <Button variant="filled" onClick={handleCopyLink} className="flex-1">
            Copy Link
          </Button>
        </div>
      </div>
    </div>
  );
}
