import { Button } from "../ui/Button-custom";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import QRCode from "react-qr-code";
import { phantomApi } from "@/api/phantomApi";

interface WalletQRDialogProps {
  qrLink: string;
  logId: string;
  onClose?: () => void;
  onWalletConnected?: () => void;
  refetchUser?: () => Promise<void>;
}

export default function WalletQRDialog({
  qrLink,
  logId,
  onClose,
  onWalletConnected,
  refetchUser,
}: WalletQRDialogProps) {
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
    if (isClosing || !logId) return;

    const checkWalletStatus = async () => {
      try {
        const response = await phantomApi.getWalletLog(logId);

        if (response.error || !response.data) {
          return;
        }

        const log = response.data;

        if (log.action === "WALLET_CONNECTED" && log.success) {
          handleClose();
          setTimeout(async () => {
            toast.success("Wallet connected successfully!");
            if (refetchUser) {
              await refetchUser();
            }
            onWalletConnected?.();
          }, 300);
        } else if (
          log.action === "CONNECTION_CANCELLED" ||
          log.action === "CONNECTION_FAILED"
        ) {
          handleClose();
          setTimeout(() => {
            toast.error("Wallet connection failed");
          }, 300);
        }
      } catch (error) {
        console.error("Error checking wallet status:", error);
      }
    };

    checkWalletStatus();
    const interval = setInterval(checkWalletStatus, 1000);

    return () => clearInterval(interval);
  }, [isClosing, logId, onWalletConnected, refetchUser]);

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
          Connect Phantom Wallet
        </h3>
        <p className="text-[#7F7B7B] text-montserrat-normal-base mb-6">
          Scan this QR code with your Phantom wallet app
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
