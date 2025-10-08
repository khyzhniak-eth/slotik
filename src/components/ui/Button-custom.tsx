import { forwardRef } from "react";
import type { ReactNode, ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { buttonVariants } from "@/types";

export interface ButtonProps
  extends Omit<ComponentPropsWithoutRef<typeof motion.button>, "children"> {
  variant?: "filled" | "outlined";
  size?: "default" | "sm" | "lg";
  icon?: ReactNode;
  unactive?: boolean;
  iconPosition?: "left" | "right";
  children?: ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "filled",
      size = "default",
      icon,
      unactive = false,
      iconPosition = "left",
      children,
      onClick,
      ...props
    },
    ref
  ) => {
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
      onClick?.(e);
    };

    return (
      <motion.button
        variants={buttonVariants}
        whileTap="tap"
        onClick={handleClick}
        className={cn(
          "cursor-pointer inline-flex items-center justify-center whitespace-nowrap rounded-[1.3175rem] montserrat-400",

          variant === "filled" && "bg-orange-gradient text-white",
          variant === "filled" && unactive && "bg-gray-gradient text-white",
          variant === "outlined" && "border-orange-gradient",

          size === "default" && "h-12 ",
          size === "sm" && "h-9 px-4 py-2 text-sm",
          size === "lg" && "h-14 px-8 py-4 text-lg",

          icon && "gap-2",

          className
        )}
        ref={ref}
        {...props}
      >
        {variant === "outlined" ? (
          <span className="inline-flex items-center justify-center text-[#FF5E2C] gap-3">
            {icon && iconPosition === "left" && (
              <span className="flex items-center">{icon}</span>
            )}
            {children}
            {icon && iconPosition === "right" && (
              <span className="flex items-center">{icon}</span>
            )}
          </span>
        ) : (
          <>
            {icon && iconPosition === "left" && (
              <span className="flex items-center">{icon}</span>
            )}
            {children}
            {icon && iconPosition === "right" && (
              <span className="flex items-center">{icon}</span>
            )}
          </>
        )}
      </motion.button>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
