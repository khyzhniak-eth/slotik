import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const isMobile =
    window.Telegram?.WebApp?.platform === "android" ||
    window.Telegram?.WebApp?.platform === "ios";

  return (
    <Sonner
      className="toaster group"
      position="top-center"
      style={isMobile ? { top: "7rem" } : {}}
      {...props}
    />
  );
};

export { Toaster };
