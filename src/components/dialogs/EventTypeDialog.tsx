import { Button } from "@/components/ui/Button-custom";

interface EventTypeDialogProps {
  onClose: () => void;
  onSelect: (isPaid: boolean) => void;
}

export default function EventTypeDialog({
  onClose,
  onSelect,
}: EventTypeDialogProps) {
  return (
    <div className="fixed inset-0 bg-white flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm mx-auto animate-in slide-in-from-bottom-5 fade-in-0 duration-300">
        <div className="text-center mb-6">
          <h3 className="text-lg font-semibold text-orange mb-2">
            Select Event Type
          </h3>
          <p className="text-gray-600 text-sm">
            Choose whether this event will be paid or free
          </p>
        </div>

        <div className="space-y-3 mb-6">
          <Button
            variant="filled"
            className="w-full"
            onClick={() => {
              window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
              onSelect(true);
            }}
          >
            Paid Event
          </Button>

          <Button
            variant="outlined"
            className="w-full"
            onClick={() => {
              window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
              onSelect(false);
            }}
          >
            Free Event
          </Button>
        </div>

        <Button
          variant="outlined"
          className="w-full"
          onClick={() => {
            window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
            onClose();
          }}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
