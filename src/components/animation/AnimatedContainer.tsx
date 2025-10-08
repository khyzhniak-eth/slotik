import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface AnimatedContainerProps {
  children: ReactNode;
  className?: string;
  animation?:
    | "fadeIn"
    | "slideUp"
    | "slideDown"
    | "slideLeft"
    | "slideRight"
    | "scale"
    | "blur"
    | "mig-blur"
    | "bounce";
  duration?: number;
  delay?: number;
  easing?:
    | "linear"
    | "easeIn"
    | "easeOut"
    | "easeInOut"
    | "circIn"
    | "circOut"
    | "circInOut"
    | "backIn"
    | "backOut"
    | "backInOut";
}

const animations = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
  },
  slideUp: {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
  },
  slideDown: {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
  },
  slideLeft: {
    initial: { opacity: 0, x: 30 },
    animate: { opacity: 1, x: 0 },
  },
  slideRight: {
    initial: { opacity: 0, x: -30 },
    animate: { opacity: 1, x: 0 },
  },
  scale: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
  },
  blur: {
    initial: {
      opacity: 0,
      scale: 0.7,
      y: 30,
      rotateX: 15,
      rotateY: -5,
      filter: "blur(20px) brightness(0.5) saturate(1.5) hue-rotate(10deg)",
    },
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
      rotateX: 0,
      rotateY: 0,
      filter: "blur(0px) brightness(1) saturate(1) hue-rotate(0deg)",
    },
  },
  bounce: {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1 },
  },
  "mig-blur": {
    initial: {
      opacity: 0,
      scale: 0.7,
      y: 30,
      rotateX: 15,
      rotateY: -5,
      filter: "blur(20px) brightness(0.5) saturate(1.5) hue-rotate(10deg)",
    },
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
      rotateX: 0,
      rotateY: 0,
      filter: "blur(0px) brightness(1) saturate(1) hue-rotate(0deg)",
    },
  },
};

export default function AnimatedContainer({
  children,
  className = "",
  animation = "mig-blur",
  duration = 0.1,
  delay = 0,
  easing = "backInOut",
}: AnimatedContainerProps) {
  const selectedAnimation = animations[animation];

  return (
    <motion.div
      className={className}
      initial={selectedAnimation.initial}
      animate={selectedAnimation.animate}
      transition={{
        duration,
        delay,
        ease: easing,
        ...(animation === "bounce" && {
          type: "spring",
          stiffness: 100,
          damping: 10,
        }),
        ...(animation === "blur" && {
          type: "spring",
          stiffness: 200,
          damping: 15,
          mass: 0.6,
          velocity: 2,
        }),
        ...(animation === "mig-blur" && {
          type: "spring",
          stiffness: 200,
          damping: 12,
          mass: 0.1,
          velocity: 2,
        }),
      }}
    >
      {children}
    </motion.div>
  );
}
