import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { EventProvider } from "./contexts/EventContext";
import { BookingProvider } from "./contexts/BookingContext";
import { Toaster } from "./components/ui/toaster";
import "./index.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <AuthProvider>
      <EventProvider>
        <BookingProvider>
          <App />
          <Toaster />
        </BookingProvider>
      </EventProvider>
    </AuthProvider>
  </BrowserRouter>
);
