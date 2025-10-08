import { useState, useEffect } from "react";

interface DurationDialogProps {
  selectedDuration: string;
  onClose?: () => void;
  onSelect?: (duration: string) => void;
}

const durations = ["15 min", "30 min", "45 min", "60 min"];

export default function DurationDialog({
  selectedDuration,
  onClose,
  onSelect,
}: DurationDialogProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isEntering, setIsEntering] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [currentSelected, setCurrentSelected] = useState(selectedDuration);

  useEffect(() => {
    const timer = setTimeout(() => setIsEntering(true), 10);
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

  const handleSelect = (duration: string) => {
    setCurrentSelected(duration);
    onSelect?.(duration);
    handleClose();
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
        <h2 className="text-montserrat-semibold-base text-orange mb-6">
          Choose duration
        </h2>

        <div className="space-y-2">
          {durations.map((duration) => (
            <button
              key={duration}
              onClick={() => {
                window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
                handleSelect(duration);
              }}
              className={`w-full p-[0.625rem] rounded-[1rem] text-center transition-all duration-200 ${
                currentSelected === duration
                  ? "bg-orange-gradient text-white"
                  : "border-orange-sm text-orange hover:bg-orange/5"
              }`}
            >
              <span className="text-inter-normal-sm">{duration}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
