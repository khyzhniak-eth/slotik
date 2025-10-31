import AnimatedContainer from "@/components/animation/AnimatedContainer";
import Layout from "@/components/layout/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { buttonVariants } from "@/types";
import { motion } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import WalletConnectDrawer from "@/components/drawers/WalletConnectDrawer";
import AvailableTimeDrawer from "@/components/drawers/AvailableTimeDrawer";
import VerificationDialog from "@/components/dialogs/VerificationDialog";
import Dialog from "@/components/dialogs/Dialog";
import WalletQRDialog from "@/components/dialogs/WalletQRDialog";
import { phantomApi } from "@/api/phantomApi";
import { profileApi } from "@/api/profileApi";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button-custom";

export default function ProfilePage() {
  const { user, refetchUser, logout } = useAuth();
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const [shouldOpenWallet, setShouldOpenWallet] = useState(false);
  const [showRemoveWalletDialog, setShowRemoveWalletDialog] = useState(false);
  const [showQRDialog, setShowQRDialog] = useState(false);
  const [qrLink, setQrLink] = useState<string>("");
  const [qrLogId, setQrLogId] = useState<string>("");
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [shouldOpenAvailableTime, setShouldOpenAvailableTime] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const message = searchParams.get("message");
  const success = searchParams.get("success") === "true";
  const walletParam = searchParams.get("wallet");

  const showDialog = message !== null;

  useEffect(() => {
    if (walletParam === "connect") {
      setShouldOpenWallet(true);
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.delete("wallet");
      navigate(`/webapp/profile?${newSearchParams.toString()}`, {
        replace: true,
      });
    }
  }, [walletParam, searchParams, navigate]);

  const handleDialogClose = () => {
    if (success && message?.includes("wallet")) {
      setShouldOpenWallet(true);
    }
  };

  const handleShowQRCode = (link: string, logId: string) => {
    setQrLink(link);
    setQrLogId(logId || "");
    setShowQRDialog(true);
  };

  const handleWalletConnected = () => {
    setShowSuccessDialog(true);
    window.Telegram.WebApp.HapticFeedback.notificationOccurred("success");
  };

  const handleSuccessDialogClose = () => {
    setShowSuccessDialog(false);
    setShouldOpenWallet(true);
  };

  const handleDeleteWallet = async () => {
    const telegramId =
      window.Telegram?.WebApp?.initDataUnsafe?.user?.id?.toString();

    if (!telegramId) {
      toast.error("Telegram user ID not found");
      return;
    }

    try {
      const response = await phantomApi.deleteWallet(telegramId);

      if (response.error) {
        toast.error("Failed to remove wallet", {
          description: response.message,
        });
        throw new Error(response.message);
      } else {
        await refetchUser();
        window.Telegram.WebApp.HapticFeedback.notificationOccurred("success");
        toast.success("Success!", {
          description: "Phantom wallet removed",
        });
      }
    } catch (error) {
      if (!(error instanceof Error && error.message)) {
        toast.error("Failed to remove wallet");
      }
      throw error;
    }
  };

  const handleLogout = async () => {
    if (!user) return;

    try {
      // Delete all Google accounts
      if (user.googleAccounts && user.googleAccounts.length > 0) {
        const deletePromises = user.googleAccounts.map((account) =>
          profileApi.deleteGoogleAccount(account.id)
        );
        
        await Promise.all(deletePromises);
      }

      // Delete wallet if exists
      if (user.wallet?.publicKey) {
        const telegramId =
          window.Telegram?.WebApp?.initDataUnsafe?.user?.id?.toString();
        if (telegramId) {
          await phantomApi.deleteWallet(telegramId);
        }
      }

      // Call logout which clears localStorage and redirects
      logout(navigate);
    } catch (error) {
      console.error("Error during logout:", error);
      // Even if there's an error, still logout locally
      logout(navigate);
    }
  };

  const primaryAccount = user?.googleAccounts?.find(
    (account) => account.isPrimary
  );

  return (
    <Layout>
      <AnimatedContainer duration={0.15} animation="blur" className="px-5">
        <div className="mb-6">
          <span className="text-montserrat-semibold-xl text-orange">
            Personal information
          </span>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-inter-normal-base text-orange">
              Google account
            </span>
            <span className="text-orange text-inter-normal-sm-underline truncate max-w-48">
              {primaryAccount?.email}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <div className="text-inter-normal-base text-orange">
              Linked calendars
            </div>
            <motion.button
              className="cursor-pointer text-orange text-inter-normal-sm-underline"
              variants={buttonVariants}
              whileTap="tap"
              onClick={() => {
                window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
                navigate("/webapp/calendars");
              }}
            >
              Check all calendars
            </motion.button>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-inter-normal-base text-orange">
              My wallet
            </span>
            <WalletConnectDrawer
              isOpen={shouldOpenWallet}
              onOpenChange={setShouldOpenWallet}
              onRemoveWallet={() => setShowRemoveWalletDialog(true)}
              onShowQRCode={handleShowQRCode}
            >
              <motion.button
                className="cursor-pointer text-orange text-inter-normal-sm-underline"
                variants={buttonVariants}
                whileTap="tap"
                onClick={() => {
                  window.Telegram.WebApp.HapticFeedback.impactOccurred(
                    "medium"
                  );
                }}
              >
                {user?.wallet.publicKey !== null
                  ? "Open wallet"
                  : "Connect wallet"}
              </motion.button>
            </WalletConnectDrawer>
          </div>
          <div className="flex justify-between items-center">
            <div className="text-inter-normal-base text-orange">
              Available time
            </div>
            <AvailableTimeDrawer
              isOpen={shouldOpenAvailableTime}
              onOpenChange={setShouldOpenAvailableTime}
            >
              <motion.button
                className="cursor-pointer text-orange text-inter-normal-sm-underline"
                variants={buttonVariants}
                whileTap="tap"
                onClick={() => {
                  window.Telegram.WebApp.HapticFeedback.impactOccurred(
                    "medium"
                  );
                }}
              >
                Set your time
              </motion.button>
            </AvailableTimeDrawer>
          </div>
        </div>
        <div className="my-12">
          <div className="flex justify-between items-center">
            <span className="text-black text-montserrat-semibold-base">
              Your plan:
            </span>
            <span className="text-orange border-light-orange-sm p-[0.625rem] text-inter-medium-sm">
              {user?.subscription?.status === "Premium" ? "PREMIUM" : "FREE"}
            </span>
            <motion.button
              className="cursor-pointer text-orange text-inter-medium-sm-underline"
              variants={buttonVariants}
              whileTap="tap"
              onClick={() => {
                window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
                navigate("/webapp/subscription");
              }}
            >
              {user?.subscription?.status === "Premium"
                ? "View plan"
                : "Upgrade plan"}
            </motion.button>
          </div>
        </div>
        <div className="mb-6">
          <span className="text-montserrat-semibold-xl text-orange">
            Events
          </span>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-inter-normal-base text-orange">
              Created events
            </span>
            <motion.button
              className="cursor-pointer text-orange text-inter-normal-sm-underline truncate max-w-48"
              variants={buttonVariants}
              whileTap="tap"
              onClick={() => {
                window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
                navigate("/webapp/events?tab=created");
              }}
            >
              View all
            </motion.button>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-inter-normal-base text-orange">
              Calendar events
            </span>
            <motion.button
              className="cursor-pointer text-orange text-inter-normal-sm-underline"
              variants={buttonVariants}
              whileTap="tap"
              onClick={() => {
                window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
                navigate("/webapp/events?tab=calendar");
              }}
            >
              View all
            </motion.button>
          </div>
        </div>

        <div className="mt-12 mb-8">
          <Button
            variant="filled"
            onClick={() => setShowLogoutDialog(true)}
            className="w-full"
          >
            Logout
          </Button>
        </div>
      </AnimatedContainer>
      {showDialog && (
        <VerificationDialog
          isSuccess={success}
          title={success ? "Success" : "Error"}
          message={message || ""}
          onClose={handleDialogClose}
        />
      )}

      {showRemoveWalletDialog && (
        <Dialog
          loadingConfirmText="Removing..."
          confirmText="Remove"
          message={`Are you sure you want to remove your Phantom wallet: ${
            user?.wallet.publicKey
              ? `${user.wallet.publicKey.slice(
                  0,
                  8
                )}...${user.wallet.publicKey.slice(-8)}`
              : "Unknown"
          }?`}
          onClose={() => {
            setShowRemoveWalletDialog(false);
          }}
          onConfirm={handleDeleteWallet}
        />
      )}

      {showQRDialog && (
        <WalletQRDialog
          qrLink={qrLink}
          logId={qrLogId}
          onClose={() => {
            setShowQRDialog(false);
            setQrLink("");
            setQrLogId("");
          }}
          onWalletConnected={handleWalletConnected}
          refetchUser={refetchUser}
        />
      )}

      {showSuccessDialog && (
        <VerificationDialog
          isSuccess={true}
          title="Success"
          message="Wallet connected successfully!"
          onClose={handleSuccessDialogClose}
        />
      )}

      {showLogoutDialog && (
        <Dialog
          loadingConfirmText="Logging out..."
          confirmText="Logout"
          message="Are you sure you want to logout? This will disconnect all your Google accounts and remove your wallet connection."
          onClose={() => setShowLogoutDialog(false)}
          onConfirm={handleLogout}
        />
      )}
    </Layout>
  );
}
