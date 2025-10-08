import { Check, X } from "lucide-react";
import { Button } from "../ui/Button-custom";
import { useState, useEffect } from "react";

interface VerificationDialogProps {
  isSuccess: boolean;
  title?: string;
  message?: string;
  onClose?: () => void;
}

export default function VerificationDialog({
  isSuccess,
  title,
  message,
  onClose,
}: VerificationDialogProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isEntering, setIsEntering] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsEntering(true), 10);

    if (isSuccess) {
      window.Telegram.WebApp.HapticFeedback.notificationOccurred("success");
    } else {
      window.Telegram.WebApp.HapticFeedback.notificationOccurred("error");
    }

    return () => clearTimeout(timer);
  }, [isSuccess]);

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
      onClose?.(); // Вызываем callback после закрытия
    }, 300);
  };

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 bg-black/40 flex items-center justify-center p-5 z-50 transition-all duration-300 ${
        isEntering && !isClosing ? "opacity-100" : "opacity-0"
      }`}
      onClick={handleClose}
    >
      <div
        className={`bg-white border-orange-sm rounded-[1rem] p-5 max-w-md w-full text-center transform transition-all duration-300 ease-out ${
          isEntering && !isClosing
            ? "scale-100 opacity-100 translate-y-0"
            : "scale-75 opacity-0 translate-y-8"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {isSuccess ? (
          <>
            <div className="w-28 h-28 bg-orange rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-16 h-16 text-white" />
            </div>
          </>
        ) : (
          <>
            <div className="w-28 h-28 bg-orange-gradient rounded-full flex items-center justify-center mx-auto mb-4">
              <X className="w-16 h-16 text-white" />
            </div>
          </>
        )}

        <h1 className="text-montserrat-semibold-2xl text-orange mb-2">
          {title}
        </h1>

        <p className="text-inter-normal-base text-gray ">{message}</p>

        <Button
          variant="outlined"
          onClick={handleClose}
          className="w-full mt-12"
        >
          Close
        </Button>
      </div>
    </div>
  );
}
