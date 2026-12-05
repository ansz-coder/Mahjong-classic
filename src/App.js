import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SignIn, SignUp } from "@clerk/react";
import { Toaster } from "@/components/ui/sonner";
import "@/App.css";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import { SettingsProvider } from "@/lib/settings";
import { PlayerProvider } from "@/lib/player";
import { RotateNotice } from "@/components/RotateNotice";
import Home from "@/pages/Home";
import Game from "@/pages/Game";

const AuthPage = ({ children }) => (
  <div className="parchment-screen min-h-screen flex items-center justify-center p-4 overflow-auto">{children}</div>
);

function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <ClerkAuthProvider>
          <PlayerProvider>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/game/:code" element={<Game />} />
              <Route path="/sign-in/*" element={<AuthPage><SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp /></AuthPage>} />
              <Route path="/sign-up/*" element={<AuthPage><SignUp routing="path" path="/sign-up" signInUrl="/sign-in" /></AuthPage>} />
            </Routes>
            <RotateNotice />
            <Toaster position="top-center" richColors />
          </PlayerProvider>
        </ClerkAuthProvider>
      </BrowserRouter>
    </SettingsProvider>
  );
}

export default App;
