import { useState, useEffect } from "react";
import { Button } from "../ui/Button-custom";

interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}

export default function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
}: ConfirmationDialogProps) {
  const [isVisible, setIsVisible] = useState(isOpen);
  const [isEntering, setIsEntering] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      setIsClosing(false);
      const timer = setTimeout(() => setIsEntering(true), 10);
      window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("medium");
      return () => clearTimeout(timer);
    } else {
      setIsEntering(false);
    }
  }, [isOpen]);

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

  if (!isVisible) return null;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, 300);
  };

  const handleConfirm = () => {
    onConfirm?.();
    handleClose();
  };

  return (
    <div
      className={`fixed inset-0 bg-black/40 flex items-center justify-center px-5 z-50 transition-all duration-300 ${
        isEntering && !isClosing ? "opacity-100" : "opacity-0"
      }`}
      onClick={handleClose}
    >
      <div
        className={`bg-white border-orange-sm rounded-[1rem] p-6 max-w-sm w-full transform transition-all duration-300 ease-out ${
          isEntering && !isClosing
            ? "scale-100 opacity-100 translate-y-0"
            : "scale-75 opacity-0 translate-y-8"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4">
          <h2 className="text-montserrat-semibold-xl text-orange mb-2">
            {title}
          </h2>
          <p className="text-inter-normal-base text-orange">{message}</p>
        </div>

        <div className="flex gap-4">
          <Button variant="outlined" onClick={handleClose} className="w-full">
            {cancelText}
          </Button>
          <Button variant="filled" onClick={handleConfirm} className="w-full">
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
