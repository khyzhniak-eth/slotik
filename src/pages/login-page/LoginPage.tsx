import MiniLogo from "@/assets/svg/mini-logo.svg";
import Logo from "@/assets/svg/logo.svg";
import Google from "@/assets/svg/google.svg";
import { Button } from "@/components/ui/Button-custom";
import AnimatedContainer from "@/components/animation/AnimatedContainer";
import SplitText from "@/components/animation/SplitText";
import { authApi } from "@/api/authApi";
import { useState } from "react";

export default function LoginPage() {
  const isMobile =
    window.Telegram?.WebApp?.platform === "android" ||
    window.Telegram?.WebApp?.platform === "ios";
  const telegramUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
  const [isLoading, setIsLoading] = useState(false);

  const tg = window.Telegram.WebApp;

  const handleGoogleLogin = async () => {
    if (!telegramUser?.id) {
      console.error("Telegram user ID not found");
      return;
    }

    setIsLoading(true);

    try {
      const response = await authApi.getOAuthUrl(telegramUser.id.toString());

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
    <div className="fixed inset-0 bg-white p-6 flex flex-col overflow-hidden">
      <AnimatedContainer className="flex justify-end">
        <img
          className={`w-10 h-10 ${isMobile ? "mt-24" : ""}`}
          src={MiniLogo}
        />
      </AnimatedContainer>

      <div className="flex-1 flex flex-col items-center justify-center gap-8">
        <AnimatedContainer className="relative w-full h-90 bg-orange-gradient rounded-[1.3175rem] flex items-center justify-center">
          <img src={Logo} />
        </AnimatedContainer>

        <AnimatedContainer className="w-full flex mt-12">
          <Button
            variant="outlined"
            className="flex-1"
            icon={<img src={Google} alt="Google" className="w-5 h-5" />}
            onClick={handleGoogleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <SplitText text={"Redirecting..."} />
            ) : (
              "Log in with Google"
            )}
          </Button>
        </AnimatedContainer>
      </div>
    </div>
  );
}
