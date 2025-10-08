import { Button } from "../ui/Button-custom";
import { useState, useEffect } from "react";
import SplitText from "../animation/SplitText";

interface DeleteCalendarDialogProps {
  message: string;
  loadingConfirmText?: string;
  confirmText?: string;
  onClose?: () => void;
  onConfirm?: () => Promise<void>;
  hideCancel?: boolean;
}

export default function DeleteCalendarDialog({
  message,
  loadingConfirmText = "Processing...",
  confirmText = "Confirm",
  onClose,
  onConfirm,
  hideCancel = false,
}: DeleteCalendarDialogProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isEntering, setIsEntering] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsEntering(true), 10);
    window.Telegram.WebApp.HapticFeedback.notificationOccurred("warning");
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

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, 300);
  };

  const handleConfirm = async () => {
    if (isLoading) return;

    setIsLoading(true);
    try {
      await onConfirm?.();
      setIsLoading(false);
      setIsClosing(true);
      setTimeout(() => {
        setIsVisible(false);
        onClose?.();
      }, 300);
    } catch (error) {
      console.error("Error in confirm action:", error);
      setIsLoading(false);
    }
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
        className={`bg-white border-orange-sm rounded-[1rem] p-8 max-w-md w-full text-center transform transition-all duration-300 ease-out ${
          isEntering && !isClosing
            ? "scale-100 opacity-100 translate-y-0"
            : "scale-75 opacity-0 translate-y-8"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-inter-normal-base text-orange">{message}</p>

        <div className="flex gap-3 mt-6">
          {!hideCancel && (
            <Button
              variant="outlined"
              onClick={handleClose}
              className="w-full"
              disabled={isLoading}
            >
              Cancel
            </Button>
          )}
          <Button
            variant="filled"
            onClick={handleConfirm}
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? <SplitText text={loadingConfirmText} /> : confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
