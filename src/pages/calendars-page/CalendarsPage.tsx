import AnimatedContainer from "@/components/animation/AnimatedContainer";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/Button-custom";
import { authApi } from "@/api/authApi";
import { profileApi } from "@/api/profileApi";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import GoogleCalendarCard from "@/components/card/GoogleCalendarCard";
import Dialog from "@/components/dialogs/Dialog";
import SplitText from "@/components/animation/SplitText";
import { toast } from "@/hooks/use-toast";
import VerificationDialog from "@/components/dialogs/VerificationDialog";

export default function CalendarsPage() {
  const { user, refetchUser } = useAuth();
  const navigate = useNavigate();
  const tg = window.Telegram.WebApp;
  const hasAddedCalendars = user?.accountAddedAvailable! > 0;

  const [searchParams] = useSearchParams();

  const message = searchParams.get("message");
  const success = searchParams.get("success") === "true";

  const showDialog = message !== null;

  const [isLoading, setIsLoading] = useState(false);
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);
  const [showLimitedDialog, setShowLimitedDialog] = useState(false);
  const [accountToDelete, setAccountToDelete] = useState<string | null>(null);
  const [loadingAccountId, setLoadingAccountId] = useState<string | null>(null);

  const handleSetPrimary = async (accountId: string) => {
    setLoadingAccountId(accountId);

    try {
      const response = await profileApi.setPrimaryAccount(
        accountId,
        user?.telegramId.toString() || ""
      );

      if (response.error) {
        toast.error("Failed to set primary account", {
          description: response.message,
        });
      } else {
        await refetchUser();
        window.Telegram.WebApp.HapticFeedback.notificationOccurred("success");
        toast.success("Success!", {
          description: "Primary account updated",
        });
      }
    } catch (error) {
      console.error("Error setting primary account:", error);
      toast.error("Failed to set primary account");
    } finally {
      setLoadingAccountId(null);
    }
  };

  const handleDeleteAccount = async () => {
    if (!accountToDelete) return;

    try {
      const response = await profileApi.deleteGoogleAccount(accountToDelete);

      if (response.error) {
        toast.error("Failed to delete calendar", {
          description: response.message,
        });
        throw new Error(response.message);
      } else {
        await refetchUser();
        const accountEmail = user?.googleAccounts.find(
          (acc) => acc.id === accountToDelete
        )?.email;
        window.Telegram.WebApp.HapticFeedback.notificationOccurred("success");
        toast.success("Success!", {
          description: `Calendar ${accountEmail} removed`,
        });
      }
    } catch (error) {
      if (!(error instanceof Error && error.message)) {
        toast.error("Failed to delete calendar");
      }
      throw error;
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);

    try {
      const response = await authApi.getOAuthUrl(
        user?.googleAccounts[0].telegramId
          ? user.googleAccounts[0].telegramId.toString()
          : ""
      );

      if (response.error) {
        console.error("Error getting OAuth URL:", response.message);
        setIsLoading(false);
        return;
      }

      window.Telegram.WebApp.openLink(response.data.oauthUrl, {
        try_instant_view: false,
      });
      tg.close();
      setIsLoading(false);
    } catch (error) {
      console.error("OAuth error:", error);
      setIsLoading(false);
    }
  };
  return (
    <Layout hasBottomNavigation={false}>
      <AnimatedContainer
        duration={0.15}
        animation="blur"
        className="px-5 pb-32"
      >
        <div className="mb-6">
          <span className="text-montserrat-semibold-2xl text-orange ">
            Linked calendars
          </span>
        </div>
        <div className="space-y-3">
          {user?.googleAccounts && user.googleAccounts.length > 0 ? (
            user.googleAccounts.map((account) => (
              <GoogleCalendarCard
                key={account.id}
                email={account.email}
                isPrimary={account.isPrimary}
                isLoading={loadingAccountId === account.id}
                onDelete={() => {
                  setAccountToDelete(account.id);
                  setShowRemoveDialog(true);
                }}
                onPrimary={() => handleSetPrimary(account.id)}
              />
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No calendars connected</p>
            </div>
          )}
        </div>
      </AnimatedContainer>

      <div className="fixed bottom-2 left-0 right-0 bg-white px-5 py-4 flex flex-col gap-2">
        <Button
          unactive={hasAddedCalendars ? false : true}
          onClick={
            hasAddedCalendars
              ? handleGoogleLogin
              : () => setShowLimitedDialog(true)
          }
          className="w-full"
        >
          {isLoading ? <SplitText text={"Redirecting..."} /> : "Add Calendar"}
        </Button>
        <Button
          onClick={() => {
            navigate("/webapp/profile");
          }}
          variant="outlined"
          className="w-full"
        >
          Back
        </Button>
      </div>

      {showRemoveDialog && (
        <Dialog
          loadingConfirmText="Removing..."
          confirmText="Remove"
          message={`Are you sure you want to remove this Google account: ${
            user?.googleAccounts.find((acc) => acc.id === accountToDelete)
              ?.email
          }?`}
          onClose={() => {
            setShowRemoveDialog(false);
            setAccountToDelete(null);
          }}
          onConfirm={handleDeleteAccount}
        />
      )}

      {showLimitedDialog && (
        <Dialog
          message={`Account limit reached. You can add up to 5 Google accounts.`}
          confirmText="Update"
          onClose={() => {
            setShowLimitedDialog(false);
          }}
          onConfirm={async () => {
            setShowLimitedDialog(false);
            navigate("/webapp/subscription");
          }}
        />
      )}

      {showDialog && (
        <VerificationDialog
          isSuccess={success}
          title={success ? "Success" : "Error"}
          message={message || ""}
        />
      )}
    </Layout>
  );
}
