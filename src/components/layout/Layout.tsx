import { type ReactNode } from "react";
import BottomNavigation from "./BottomNavigation";
import Header from "./Header";

interface LayoutProps {
  children: ReactNode;
  className?: string;
  hasHeader?: boolean;
  hasBottomNavigation?: boolean;
  customHeader?: ReactNode;
}

export default function Layout({
  children,
  hasHeader = true,
  hasBottomNavigation = true,
  className,
  customHeader,
}: LayoutProps) {
  const isMobile =
    window.Telegram?.WebApp?.platform === "android" ||
    window.Telegram?.WebApp?.platform === "ios";
  return (
    <div className="fixed inset-0 bg-white flex flex-col">
      {customHeader ? customHeader : hasHeader && <Header />}

      <main
        className={`flex-1 overflow-y-auto ${
          customHeader
            ? "pt-12"
            : hasHeader
            ? isMobile
              ? "pt-52"
              : "pt-33"
            : isMobile
            ? "pt-33"
            : "pt-12"
        } ${hasBottomNavigation ? "pb-36" : "pb-0"} ${className || ""}`}
      >
        {children}
      </main>

      {hasBottomNavigation && <BottomNavigation />}
    </div>
  );
}
