import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useTelegramWebApp } from "@/hooks/useTelegramWebApp";
import LoginPage from "@/pages/login-page/LoginPage";
import HomePage from "./pages/home-page/HomePage";
import EventsPage from "./pages/events-page/EventsPage";
import SettingsPage from "./pages/settings-page/SettingsPage";
import ProfilePage from "./pages/profile-page/ProfilePage";
import AuthVerificationPage from "./pages/auth-verification-page/AuthVerificationPage";
import PaymentConfirmationPage from "./pages/payment-verification-page/PaymentConfirmationPage";
import Loader from "./components/loader/SplashLoader";
import CalendarsPage from "./pages/calendars-page/CalendarsPage";
import WalletConfirmationPage from "./pages/wallet-confirmation-page/WalletConfirmationPage";
import SubscriptionPage from "./pages/subscription-page/SubscriptionPage";
import CreateEventPage from "./pages/create-event-page/CreateEventPage";
import EditEventPage from "./pages/edit-event-page/EditEventPage";
import EditBookingPage from "./pages/edit-booking-page/EditBookingPage";
import EventBookingPage from "./pages/event-booking-page/EventBookingPage";
import EventSuccessPage from "./pages/event-success-page/EventSuccessPage";
import BookingSuccessPage from "./pages/booking-success-page/BookingSuccessPage";
import { Toaster } from "@/components/ui/toaster";

function App() {
  const { isAuthenticated, isLoading, hasProfile } = useAuth();
  const { isAvailable: isTelegramWebApp } = useTelegramWebApp();

  const isOAuthCallback =
    window.location.pathname === "/webapp/api/auth/oauth/callback";

  const isWalletConfirmationCallback =
    window.location.pathname === "/webapp/wallet/wallet-confirmation";

  const isPaymentConfirmationCallback =
    window.location.pathname === "/webapp/payment/payment-confirmation";

  if (
    !isTelegramWebApp &&
    !isOAuthCallback &&
    !isWalletConfirmationCallback &&
    !isPaymentConfirmationCallback
  ) {
    return (
      <div className="fixed inset-0 bg-white flex items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            This app is only available in Telegram
          </h1>
          <p className="text-gray-600 mb-6">
            Please open this app through the Telegram bot to continue
          </p>
          <div className="text-sm text-gray-400">
            App is designed to work within Telegram WebApp environment
          </div>
        </div>
      </div>
    );
  }

  if (
    isLoading &&
    !isOAuthCallback &&
    !isWalletConfirmationCallback &&
    !isPaymentConfirmationCallback
  ) {
    return <Loader />;
  }

  if (isOAuthCallback) {
    return (
      <>
        <Routes>
          <Route
            path="/webapp/api/auth/oauth/callback"
            element={<AuthVerificationPage />}
          />
        </Routes>
        <Toaster />
      </>
    );
  }

  if (isWalletConfirmationCallback) {
    return (
      <>
        <Routes>
          <Route
            path="/webapp/wallet/wallet-confirmation"
            element={<WalletConfirmationPage />}
          />
        </Routes>
        <Toaster />
      </>
    );
  }

  if (isPaymentConfirmationCallback) {
    return (
      <>
        <Routes>
          <Route
            path="/webapp/payment/payment-confirmation"
            element={<PaymentConfirmationPage />}
          />
        </Routes>
        <Toaster />
      </>
    );
  }

  if (!isAuthenticated || !hasProfile) {
    return (
      <>
        <Routes>
          <Route path="/webapp/login" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/webapp/login" replace />} />
        </Routes>
        <Toaster />
      </>
    );
  }

  return (
    <Routes>
      <Route
        path="/webapp/api/auth/oauth/callback"
        element={<AuthVerificationPage />}
      />
      <Route
        path="/webapp/wallet/wallet-confirmation"
        element={<WalletConfirmationPage />}
      />
      <Route
        path="/webapp/payment/payment-confirmation"
        element={<PaymentConfirmationPage />}
      />
      <Route path="/webapp" element={<HomePage />} />
      <Route path="/webapp/home" element={<HomePage />} />
      <Route path="/webapp/events" element={<EventsPage />} />
      <Route path="/webapp/profile" element={<ProfilePage />} />
      <Route path="/webapp/subscription" element={<SubscriptionPage />} />
      <Route path="/webapp/settings" element={<SettingsPage />} />
      <Route path="/webapp/calendars" element={<CalendarsPage />} />
      <Route path="/webapp/create-event-range" element={<CreateEventPage />} />
      <Route path="/webapp/edit-event/:eventId" element={<EditEventPage />} />
      <Route
        path="/webapp/edit-booking/:bookingId"
        element={<EditBookingPage />}
      />
      <Route
        path="/webapp/event-booking/:eventId"
        element={<EventBookingPage />}
      />
      <Route path="/webapp/event-success" element={<EventSuccessPage />} />
      <Route path="/webapp/booking-success" element={<BookingSuccessPage />} />
      <Route path="/webapp/login" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
