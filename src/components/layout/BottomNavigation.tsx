import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import Home from "@/assets/svg/home.svg";
import Events from "@/assets/svg/events.svg";
import Profile from "@/assets/svg/profile.svg";
import Settings from "@/assets/svg/settings.svg";
import { buttonVariants } from "@/types";

interface MobileBottomNavigationProps {
  isVisible?: boolean;
}

export default function MobileBottomNavigation({
  isVisible = true,
}: MobileBottomNavigationProps) {
  

  const navigate = useNavigate();
  const location = useLocation();

  const navigationItems = [
    {
      id: 1,
      name: "Home",
      icon: Home,
      route: "/webapp/home",
    },
    {
      id: 2,
      name: "Events",
      icon: Events,
      route: "/webapp/events",
    },
    {
      id: 3,
      name: "Profile",
      icon: Profile,
      route: "/webapp/profile",
    },
    {
      id: 4,
      name: "Settings",
      icon: Settings,
      route: "/webapp/settings",
    },
  ];

  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 z-10 px-4 pt-0 py-8  bg-white"
      animate={{
        y: isVisible ? 0 : 100,
      }}
      transition={{
        duration: 0.1,
        ease: "easeInOut",
      }}
    >
      <div className="flex justify-around items-center safe-area-pb">
        {navigationItems.map((item) => {
          const isActive = location.pathname === item.route;
          return (
            <motion.button
              key={item.id}
              className={`flex flex-col items-center cursor-pointer`}
              variants={buttonVariants}
              whileTap="tap"
              onClick={() => {
                if (isActive) {
                  window.Telegram.WebApp.HapticFeedback.notificationOccurred(
                    "warning"
                  );
                } else {
                  window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
                  navigate(item.route);
                }
              }}
            >
              <motion.div
                className="w-12 h-0.75 rounded-full bg-orange"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{
                  scaleX: isActive ? 1 : 0,
                  opacity: isActive ? 1 : 0,
                }}
                transition={{ duration: 0.15, ease: "easeInOut" }}
              />

              <span className="p-1 inter-400 text-orange">{item.name}</span>

              <div className="relative">
                <div className="w-12 h-12 border-orange bg-white"></div>
                <img
                  className="w-12 h-12 absolute top-0 left-0"
                  src={item.icon}
                />
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
