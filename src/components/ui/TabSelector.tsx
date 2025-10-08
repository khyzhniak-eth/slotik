import { motion } from "framer-motion";
import { buttonVariants } from "@/types";

interface Tab {
  id: string;
  label: string;
}

interface TabSelectorProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  className?: string;
}

export default function TabSelector({
  tabs,
  activeTab,
  onTabChange,
  className = "",
}: TabSelectorProps) {
  const handleTabClick = (tabId: string) => {
    onTabChange(tabId);
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
  };

  return (
    <div className={`flex gap-2 w-full ${className}`}>
      {tabs.map((tab) => (
        <motion.button
          key={tab.id}
          onClick={() => handleTabClick(tab.id)}
          whileTap={buttonVariants.tap}
          className={`flex-1 py-2 rounded-full text-center transition-all ${
            activeTab === tab.id
              ? "bg-white text-orange"
              : "bg-transparent border-1 border-white text-white"
          }`}
        >
          <span className="text-inter-normal-base">{tab.label}</span>
        </motion.button>
      ))}
    </div>
  );
}
