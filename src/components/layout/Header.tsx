import WhiteMiniLogo from "@/assets/svg/white-mini-logo.svg";
import { useAuth } from "@/contexts/AuthContext";

export default function Header() {
  const { user } = useAuth();
  const isMobile =
    window.Telegram?.WebApp?.platform === "android" ||
    window.Telegram?.WebApp?.platform === "ios";

  const primaryAccount = user?.googleAccounts?.find(
    (account) => account.isPrimary
  );

  return (
    <header className={`fixed w-full z-50`}>
      <div className={`bg-white py-12" ${isMobile ? "pt-32" : "pt-12"}`} />

      <div className="relative w-full h-[2.375rem] bg-header flex items-center pl-3 pr-5 ">
        <div className="flex items-center">
          <div className="inline-block p-2 mr-3 bg-white ">
            <img
              src={primaryAccount?.picture}
              alt="User Avatar"
              className="w-24 h-24 rounded-[0.25rem] object-cover block"
            />
          </div>

          <div>
            <h1 className="text-white inter-700">{primaryAccount?.name}</h1>
          </div>
        </div>

        <div className="w-12 h-12 rounded flex items-center justify-center ml-auto">
          <img
            src={WhiteMiniLogo}
            className="w-10 h-10 rounded-[0.25rem] object-cover block"
          />
        </div>
      </div>
    </header>
  );
}
