import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { buttonVariants } from "@/types";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { profileApi, type AvailabilityUpdateRequest } from "@/api/profileApi";
import SplitText from "@/components/animation/SplitText";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/Button-custom";
import AnimatedContainer from "../animation/AnimatedContainer";

interface AvailableTimeDrawerProps {
  children: React.ReactNode;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface DaySchedule {
  isAvailable: boolean;
  startTime: string;
  endTime: string;
}

interface WeekSchedule {
  [key: string]: DaySchedule;
}

const defaultSchedule: WeekSchedule = {
  Sunday: { isAvailable: false, startTime: "09:00", endTime: "18:00" },
  Monday: { isAvailable: true, startTime: "09:00", endTime: "18:00" },
  Tuesday: { isAvailable: true, startTime: "09:00", endTime: "18:00" },
  Wednesday: { isAvailable: true, startTime: "09:00", endTime: "18:00" },
  Thursday: { isAvailable: true, startTime: "09:00", endTime: "18:00" },
  Friday: { isAvailable: true, startTime: "09:00", endTime: "18:00" },
  Saturday: { isAvailable: false, startTime: "09:00", endTime: "18:00" },
};

const timeOptions = [
  "06:00",
  "06:30",
  "07:00",
  "07:30",
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
  "21:30",
  "22:00",
  "22:30",
  "23:00",
  "23:30",
  "24:00",
];

const convertApiToSchedule = (apiAvailability: any): WeekSchedule => {
  if (!apiAvailability) return defaultSchedule;

  const dayMapping: { [key: string]: string } = {
    Sunday: "sunday",
    Monday: "monday",
    Tuesday: "tuesday",
    Wednesday: "wednesday",
    Thursday: "thursday",
    Friday: "friday",
    Saturday: "saturday",
  };

  const schedule: WeekSchedule = {};

  Object.entries(dayMapping).forEach(([displayDay, apiDay]) => {
    const apiData = apiAvailability[apiDay];
    schedule[displayDay] = {
      isAvailable: apiData?.checked || false,
      startTime: apiData?.start || "09:00",
      endTime: apiData?.end || "18:00",
    };
  });

  return schedule;
};

export default function AvailableTimeDrawer({
  children,
  isOpen,
  onOpenChange,
}: AvailableTimeDrawerProps) {
  const { user, refetchUser } = useAuth();
  const [internalOpen, setInternalOpen] = useState(false);
  const [schedule, setSchedule] = useState<WeekSchedule>(defaultSchedule);
  const [isResetting, setIsResetting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);

  const drawerOpen = isOpen !== undefined ? isOpen : internalOpen;
  const setDrawerOpen = onOpenChange || setInternalOpen;

  useEffect(() => {
    if (user?.availability) {
      const convertedSchedule = convertApiToSchedule(user.availability);
      setSchedule(convertedSchedule);
    }
  }, [user?.availability]);

  useEffect(() => {
    if (drawerOpen && user?.availability) {
      const convertedSchedule = convertApiToSchedule(user.availability);
      setSchedule(convertedSchedule);
      setAnimationKey((prev) => prev + 1);
    }
  }, [drawerOpen, user?.availability]);

  const toggleDayAvailability = (day: string) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        isAvailable: !prev[day].isAvailable,
      },
    }));
    window.Telegram.WebApp.HapticFeedback.impactOccurred("light");
  };

  const updateDayTime = (
    day: string,
    timeType: "startTime" | "endTime",
    value: string
  ) => {
    setSchedule((prev) => {
      const currentDay = prev[day];
      let newStartTime = currentDay.startTime;
      let newEndTime = currentDay.endTime;

      if (timeType === "startTime") {
        newStartTime = value;
        if (value >= currentDay.endTime) {
          const startIndex = timeOptions.indexOf(value);
          const nextTimeIndex = Math.min(
            startIndex + 2,
            timeOptions.length - 1
          );
          newEndTime = timeOptions[nextTimeIndex];
        }
      } else if (timeType === "endTime") {
        if (value <= currentDay.startTime) {
          window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
          return prev;
        }
        newEndTime = value;
      }

      return {
        ...prev,
        [day]: {
          ...prev[day],
          startTime: newStartTime,
          endTime: newEndTime,
        },
      };
    });
  };

  const handleReset = async () => {
    if (!user?.googleAccounts) {
      toast.error("No Google accounts found");
      return;
    }

    const primaryAccount = user.googleAccounts.find(
      (account) => account.isPrimary
    );
    if (!primaryAccount) {
      toast.error("No primary Google account found");
      return;
    }

    setIsResetting(true);

    try {
      const response = await profileApi.resetAvailability(primaryAccount.id);

      if (response.error) {
        toast.error(response.message || "Failed to reset availability");
        return;
      }

      await refetchUser();

      window.Telegram.WebApp.HapticFeedback.notificationOccurred("success");
      toast.success("Success!", {
        description: "Available time reset to default",
      });
    } catch (error) {
      console.error("Error resetting availability:", error);
      toast.error("Failed to reset availability");
    } finally {
      setIsResetting(false);
    }
  };

  const handleSave = async () => {
    if (!user?.googleAccounts) {
      toast.error("No Google accounts found");
      return;
    }

    const primaryAccount = user.googleAccounts.find(
      (account) => account.isPrimary
    );
    if (!primaryAccount) {
      toast.error("No primary Google account found");
      return;
    }

    setIsSaving(true);

    try {
      const apiFormat: AvailabilityUpdateRequest = {
        mondayAvailable: schedule.Monday.isAvailable,
        mondayStart: schedule.Monday.startTime,
        mondayEnd: schedule.Monday.endTime,
        tuesdayAvailable: schedule.Tuesday.isAvailable,
        tuesdayStart: schedule.Tuesday.startTime,
        tuesdayEnd: schedule.Tuesday.endTime,
        wednesdayAvailable: schedule.Wednesday.isAvailable,
        wednesdayStart: schedule.Wednesday.startTime,
        wednesdayEnd: schedule.Wednesday.endTime,
        thursdayAvailable: schedule.Thursday.isAvailable,
        thursdayStart: schedule.Thursday.startTime,
        thursdayEnd: schedule.Thursday.endTime,
        fridayAvailable: schedule.Friday.isAvailable,
        fridayStart: schedule.Friday.startTime,
        fridayEnd: schedule.Friday.endTime,
        saturdayAvailable: schedule.Saturday.isAvailable,
        saturdayStart: schedule.Saturday.startTime,
        saturdayEnd: schedule.Saturday.endTime,
        sundayAvailable: schedule.Sunday.isAvailable,
        sundayStart: schedule.Sunday.startTime,
        sundayEnd: schedule.Sunday.endTime,
      };

      const response = await profileApi.updateAvailability(
        primaryAccount.id,
        apiFormat
      );

      if (response.error) {
        toast.error(response.message || "Failed to save availability");
        return;
      }

      await refetchUser();

      window.Telegram.WebApp.HapticFeedback.notificationOccurred("success");
      toast.success("Success!", {
        description: "Available time saved successfully",
      });
    } catch (error) {
      console.error("Error saving availability:", error);
      toast.error("Failed to save availability");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
      <DrawerTrigger asChild>{children}</DrawerTrigger>
      <DrawerContent className="max-h-[90vh]">
        <AnimatedContainer
          key={animationKey}
          duration={0.15}
          animation="mig-blur"
          easing="linear"
        >
          <div className="relative">
            <DrawerClose asChild>
              <motion.button
                className="cursor-pointer absolute top-4 right-4 p-2"
                variants={buttonVariants}
                whileTap="tap"
                onClick={() => {
                  window.Telegram.WebApp.HapticFeedback.impactOccurred(
                    "medium"
                  );
                }}
              >
                <X className="w-6 h-6 text-orange" />
              </motion.button>
            </DrawerClose>
          </div>

          <div className="px-5 pb-4 mt-12 overflow-y-auto">
            <span className="text-montserrat-semibold-2xl text-orange block mb-4">
              General available time
            </span>

            <div className="">
              {Object.entries(schedule).map(([day, daySchedule]) => (
                <div
                  key={day}
                  className="flex items-center justify-between h-12 min-h-12"
                >
                  <motion.div
                    className="flex items-center gap-3 cursor-pointer"
                    variants={buttonVariants}
                    whileTap="tap"
                    onClick={() => toggleDayAvailability(day)}
                  >
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        daySchedule.isAvailable
                          ? "bg-orange"
                          : "border-1 border-[#ff5e2c] bg-white"
                      }`}
                    />

                    <span
                      className={`text-montserrat-semibold-base ${
                        daySchedule.isAvailable
                          ? "text-orange"
                          : "text-gray-300"
                      }`}
                    >
                      {day}
                    </span>
                  </motion.div>

                  <div className=" flex justify-end">
                    {daySchedule.isAvailable ? (
                      <div className="flex gap-2">
                        <select
                          value={daySchedule.startTime}
                          onChange={(e) =>
                            updateDayTime(day, "startTime", e.target.value)
                          }
                          className="px-4 py-2 border-orange-sm text-orange rounded-[1rem] text-montserrat-semibold-base bg-white appearance-none focus:outline-none"
                        >
                          {timeOptions
                            .filter((time) => time <= "23:30")
                            .map((time) => (
                              <option key={time} value={time}>
                                {time}
                              </option>
                            ))}
                        </select>

                        <select
                          value={daySchedule.endTime}
                          onChange={(e) =>
                            updateDayTime(day, "endTime", e.target.value)
                          }
                          className="px-4  border-orange-sm text-orange rounded-[1rem] text-montserrat-semibold-base bg-white appearance-none focus:outline-none"
                        >
                          {timeOptions
                            .filter(
                              (time) =>
                                time > daySchedule.startTime && time >= "06:30"
                            )
                            .map((time) => (
                              <option key={time} value={time}>
                                {time}
                              </option>
                            ))}
                        </select>
                      </div>
                    ) : (
                      <span className="text-gray-300 text-montserrat-normal-sm flex items-center">
                        unavailable
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </AnimatedContainer>

        <DrawerFooter>
          <div className="flex gap-3">
            <Button
              variant="outlined"
              className="flex-1"
              onClick={handleReset}
              disabled={isResetting || isSaving}
            >
              {isResetting ? <SplitText text={"Resetting..."} /> : "Reset"}
            </Button>
            <Button
              variant="filled"
              className="flex-1"
              onClick={handleSave}
              disabled={isResetting || isSaving}
            >
              {isSaving ? <SplitText text={"Saving..."} /> : "Save"}
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
