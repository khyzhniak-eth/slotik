import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import Phantom from "@/assets/svg/phantom.png";
import { buttonVariants } from "@/types";
import { phantomApi } from "@/api/phantomApi";
import { toast } from "sonner";
import SplitText from "@/components/animation/SplitText";
import AnimatedContainer from "../animation/AnimatedContainer";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/Button-custom";
import { useAuth } from "@/contexts/AuthContext";

interface WalletConnectDrawerProps {
  children: React.ReactNode;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onRemoveWallet?: () => void;
  onShowQRCode?: (link: string, logId: string) => void;
}

export default function WalletConnectDrawer({
  children,
  isOpen,
  onOpenChange,
  onRemoveWallet,
  onShowQRCode,
}: WalletConnectDrawerProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);

  const { user } = useAuth();

  const walletDrawerOpen = isOpen !== undefined ? isOpen : internalOpen;
  const setWalletDrawerOpen = onOpenChange || setInternalOpen;

  const tg = window.Telegram.WebApp;

  useEffect(() => {
    if (walletDrawerOpen) {
      setAnimationKey((prev) => prev + 1);
    }
  }, [walletDrawerOpen]);

  const isMobile = tg.platform === "android" || tg.platform === "ios";

  const handleConnectWallet = async () => {
    if (!window.Telegram?.WebApp?.initDataUnsafe?.user?.id) {
      console.error("Telegram user ID not found");
      return;
    }

    setIsConnecting(true);

    try {
      const response = await phantomApi.getConnectLink(
        window.Telegram.WebApp.initDataUnsafe.user.id.toString()
      );

      if (response.error || !response.data) {
        toast.error(response.message || "Failed to get connect link");
        setIsConnecting(false);
        return;
      }

      if (isMobile) {
        window.Telegram.WebApp.openLink(response.data.connectUrl, {
          try_instant_view: false,
        });
        tg.close();
      } else {
        setWalletDrawerOpen(false);
        setTimeout(() => {
          if (response.data?.connectUrl) {
            onShowQRCode?.(response.data.connectUrl, response.data.logId);
          }
        }, 300);
      }

      setIsConnecting(false);
    } catch (error) {
      console.error("Phantom connect error:", error);
      toast.error("Failed to connect wallet");
      setIsConnecting(false);
    }
  };

  return (
    <Drawer open={walletDrawerOpen} onOpenChange={setWalletDrawerOpen}>
      <DrawerTrigger asChild>{children}</DrawerTrigger>
      <DrawerContent>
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
          <div className="px-4 pb-4 mt-12">
            {user?.wallet.publicKey !== null ? (
              <>
                <div className="mb-8">
                  <span className="text-montserrat-medium-xl text-orange">
                    My Wallet
                  </span>
                  <div className="flex justify-start mt-1">
                    <p className="text-[#7F7B7B] text-montserrat-normal-base">
                      Your connected Phantom wallet
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-orange text-montserrat-medium-base mb-2">
                    Wallet address:
                  </p>

                  <div className="w-full bg-white border-1 border-[#D9D9D9] rounded-2xl py-3 px-5 flex items-center gap-3">
                    <img src={Phantom} alt="Phantom" className="w-5 h-4" />
                    <span className="text-black text-montserrat-medium-base truncate max-w-72 block">
                      {user?.wallet.publicKey ?? ""}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <span className="text-montserrat-medium-xl text-orange">
                  Connect
                </span>
                <p className="text-[#7F7B7B] text-montserrat-normal-base mt-1 mb-8">
                  Add your wallet to receive future payments!
                </p>

                <div className="mb-4">
                  <p className="text-orange text-montserrat-medium-base mb-2">
                    Select wallet:
                  </p>

                  <div className="w-full bg-white border-1 border-[#D9D9D9] rounded-2xl py-3 px-5 flex items-center gap-3">
                    <img src={Phantom} alt="Phantom" className="w-5 h-4" />
                    <span className="text-black text-montserrat-medium-base">
                      Phantom
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </AnimatedContainer>
        <DrawerFooter>
          {user?.wallet.publicKey !== null ? (
            <div className="flex gap-3">
              <Button
                variant="outlined"
                className="flex-1"
                onClick={() => {
                  window.Telegram.WebApp.HapticFeedback.impactOccurred(
                    "medium"
                  );
                  setWalletDrawerOpen(false);
                  setTimeout(() => {
                    onRemoveWallet?.();
                  }, 300);
                }}
              >
                Remove
              </Button>
              <Button
                variant="filled"
                className="flex-1"
                onClick={handleConnectWallet}
                disabled={isConnecting}
              >
                {isConnecting ? (
                  <SplitText text={"Redirecting..."} />
                ) : (
                  "Change"
                )}
              </Button>
            </div>
          ) : (
            <Button
              variant="filled"
              className="w-full"
              onClick={handleConnectWallet}
              disabled={isConnecting}
            >
              {isConnecting ? (
                <SplitText text={"Redirecting..."} />
              ) : (
                "Add Wallet"
              )}
            </Button>
          )}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
