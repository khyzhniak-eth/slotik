import { useState, useRef, useEffect } from "react";
import AnimatedContainer from "@/components/animation/AnimatedContainer";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/Button-custom";
import Dialog from "@/components/dialogs/Dialog";
import SplitText from "@/components/animation/SplitText";
import VerificationDialog from "@/components/dialogs/VerificationDialog";
import PaymentQRDialog from "@/components/dialogs/PaymentQRDialog";
import { phantomApi, type PaymentData } from "@/api/phantomApi";
import { toast } from "sonner";

import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, useSearchParams } from "react-router-dom";
export default function SubscriptionPage() {
  const { user, refetchUser } = useAuth();
  const navigate = useNavigate();
  const tg = window.Telegram.WebApp;

  const carouselRef = useRef<HTMLDivElement>(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showWalletDialog, setShowWalletDialog] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showPaymentQRDialog, setShowPaymentQRDialog] = useState(false);
  const [paymentQrLink, setPaymentQrLink] = useState<string>("");
  const [paymentId, setPaymentId] = useState<string>("");

  const [searchParams] = useSearchParams();
  const message = searchParams.get("message");
  const success = searchParams.get("success") === "true";
  const showDialog = message !== null;

  const subscriptionExpiry = user?.subscription?.expiry;
  const isSubscriptionExpired = subscriptionExpiry
    ? new Date(subscriptionExpiry) < new Date()
    : false;

  const subscriptionStatus = user?.subscription?.status?.toLowerCase();

  const isFreePlan =
    subscriptionStatus === "free" ||
    !subscriptionStatus ||
    (subscriptionStatus === "premium" && isSubscriptionExpired);
  const isPremiumPlan =
    subscriptionStatus === "premium" && !isSubscriptionExpired;
  const isWalletConnected = user?.wallet?.publicKey !== null;

  useEffect(() => {
    if (isPremiumPlan && carouselRef.current) {
      setTimeout(() => {
        if (carouselRef.current) {
          const cardWidth = carouselRef.current.offsetWidth;
          carouselRef.current.scrollTo({
            left: cardWidth,
            behavior: "smooth",
          });
          setCurrentCardIndex(1);
        }
      }, 300);
    }
  }, [isPremiumPlan, user?.subscription]);

  const handleScroll = () => {
    if (!carouselRef.current) return;

    const scrollLeft = carouselRef.current.scrollLeft;
    const cardWidth = carouselRef.current.offsetWidth;
    const newCardIndex = Math.round(scrollLeft / cardWidth);

    if (newCardIndex !== currentCardIndex) {
      setCurrentCardIndex(newCardIndex);
      window.Telegram.WebApp.HapticFeedback.impactOccurred("light");
    }
  };

  const handlePayment = async () => {
    window.Telegram.WebApp.HapticFeedback.impactOccurred("light");

    if (!isWalletConnected) {
      setShowWalletDialog(true);
      return;
    }

    if (!user?.telegramId) {
      toast.error("User ID not found");
      return;
    }

    setIsProcessingPayment(true);

    try {
      const paymentData: PaymentData = {
        telegramId: user.telegramId.toString(),
        type: "SUBSCRIPTION",
      };

      const response = await phantomApi.createPayment(paymentData);

      if (response.error || !response.data) {
        toast.error("Failed to create payment", {
          description: response.message || "Unknown error occurred",
        });
        return;
      }

      const paymentUrl = response.data.link;
      const paymentIdFromResponse = response.data.id;

      if (paymentUrl && paymentIdFromResponse) {
        const isMobile = tg.platform === "android" || tg.platform === "ios";

        if (isMobile) {
          tg.close();
          window.Telegram.WebApp.openLink(paymentUrl, {
            try_instant_view: false,
          });
        } else {
          setPaymentQrLink(paymentUrl);
          setPaymentId(paymentIdFromResponse);
          setShowPaymentQRDialog(true);
        }
      } else {
        toast.error("Payment URL not received");
      }
    } catch (error) {
      toast.error("Failed to create payment");
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleConnectWallet = async () => {
    setShowWalletDialog(false);
    navigate("/webapp/profile?wallet=connect");
  };

  const handlePaymentSuccess = () => {
    setShowPaymentQRDialog(false);
    navigate(
      "/webapp/subscription?success=true&message=Payment completed successfully! Your subscription has been activated."
    );
  };

  return (
    <Layout
      className="bg-[#EDEBE8] overflow-hidden"
      hasBottomNavigation={false}
      hasHeader={false}
    >
      <AnimatedContainer
        duration={0.15}
        animation="blur"
        className="px-5 h-screen overflow-hidden"
      >
        <div className="flex items-center justify-center justi mb-2">
          <span className="text-montserrat-semibold-2xl text-orange">
            Your plan
          </span>
        </div>

        <p className="text-center text-montserrat-normal-base text-[#6A6A6A] mb-16 px-10">
          Select the best plan that suits your needs
        </p>

        <div
          ref={carouselRef}
          className="overflow-x-scroll snap-x snap-mandatory -mx-5 "
          style={{ scrollBehavior: "auto" }}
          onScroll={handleScroll}
        >
          <div className="flex gap-1">
            <div className="w-[calc(100vw-4rem)] flex-shrink-0 snap-start pr-2 pl-16">
              <div className="bg-white rounded-[1rem] p-6 border border-[#D9D9D9] border-shadow-[#D9D9D9]/25 h-90 flex flex-col">
                <div className="text-center mb-8">
                  <span className="text-orange text-montserrat-medium-xl">
                    Free Trial
                  </span>
                </div>

                <div className="text-center mb-8">
                  <span className="text-black text-montserrat-medium-4xl">
                    Free
                  </span>
                </div>

                <div className="space-y-1 mb-8 flex-1">
                  <div className="text-center text-montserrat-normal-sm text-[#101010]">
                    Connect {user?.accountAddedAvailable || 3} calendars
                  </div>
                  <div className="text-center text-montserrat-normal-sm text-[#101010]">
                    Limited Events
                  </div>
                </div>

                {isFreePlan && (
                  <Button
                    variant="filled"
                    className="w-full mt-auto"
                    disabled
                    onClick={() => {
                      window.Telegram.WebApp.HapticFeedback.impactOccurred(
                        "light"
                      );
                    }}
                  >
                    Current Plan
                  </Button>
                )}
              </div>
            </div>

            <div className="w-[calc(100vw-4rem)] flex-shrink-0 snap-start pl-2 pr-18">
              <div className="bg-white rounded-[1rem] p-6 border border-[#D9D9D9] border-shadow-[#D9D9D9]/25 h-90 flex flex-col">
                <div className="text-center">
                  <span className="text-orange text-montserrat-medium-xl">
                    Premium pack
                  </span>
                </div>

                <div className="text-center mb-6">
                  <span className="text-montserrat-normal-sm text-[#A0A0A0]">
                    per 1 year
                  </span>
                </div>

                <div className="text-center mb-6 flex justify-center items-center gap-1">
                  <span className="text-black text-montserrat-medium-4xl">
                    0.25
                  </span>

                  <span className="text-black text-montserrat-normal-sm text-orange">
                    SOL
                  </span>
                </div>

                <div className="space-y-1 mb-4 flex-1">
                  <div className="text-center text-montserrat-normal-sm text-[#101010]">
                    Connect 15 calendars
                  </div>
                  <div className="text-center text-montserrat-normal-sm text-[#101010]">
                    Unlimited Events
                  </div>
                </div>

                {isPremiumPlan && subscriptionExpiry && (
                  <div className="mb-4">
                    <div className="text-center text-montserrat-normal-xs text-[#A0A0A0]">
                      Exp. date -{" "}
                      {new Date(subscriptionExpiry).toLocaleDateString("en-GB")}
                    </div>
                  </div>
                )}

                <Button
                  variant={isPremiumPlan ? "outlined" : "filled"}
                  className="w-full mt-auto"
                  disabled={isProcessingPayment}
                  onClick={
                    isPremiumPlan
                      ? () => {
                          window.Telegram.WebApp.HapticFeedback.impactOccurred(
                            "light"
                          );
                        }
                      : handlePayment
                  }
                >
                  {isPremiumPlan ? (
                    "Current Plan"
                  ) : isProcessingPayment ? (
                    <SplitText text={"Redirecting..."} />
                  ) : (
                    "Pay"
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </AnimatedContainer>

      <div className="fixed bottom-4 left-0 right-0 px-5 py-4">
        <Button
          onClick={() => {
            navigate("/webapp/profile");
          }}
          className="w-full"
        >
          Back to profile
        </Button>
      </div>

      {showWalletDialog && (
        <Dialog
          message="Connect your Phantom wallet to receive payments for calls and make app purchases."
          confirmText="Connect Phantom"
          onConfirm={handleConnectWallet}
          onClose={() => setShowWalletDialog(false)}
          hideCancel={true}
        />
      )}

      {showDialog && (
        <VerificationDialog
          isSuccess={success}
          title={success ? "Success" : "Error"}
          message={message || ""}
          onClose={() => {
            window.history.replaceState(
              {},
              document.title,
              window.location.pathname
            );
          }}
        />
      )}

      {showPaymentQRDialog && (
        <PaymentQRDialog
          qrLink={paymentQrLink}
          paymentId={paymentId}
          onClose={() => {
            setShowPaymentQRDialog(false);
            setPaymentQrLink("");
            setPaymentId("");
          }}
          onPaymentSuccess={handlePaymentSuccess}
          refetchUser={refetchUser}
        />
      )}
    </Layout>
  );
}
