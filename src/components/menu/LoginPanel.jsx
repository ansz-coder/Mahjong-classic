import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { usePlayer, errMsg } from "@/lib/player";
import { useSettings } from "@/lib/settings";
import { Input } from "@/components/ui/input";

const GoogleMark = () => (
  <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden>
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);

export const LoginPanel = () => {
  const { loginGuest } = usePlayer();
  const { t } = useSettings();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const guest = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try { await loginGuest(name.trim()); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <div data-testid="login-panel" className="parchment-dialog rounded-2xl p-4 sm:p-6 float-in">
      <h2 className="font-display text-base md:text-lg font-bold text-[#5A2E12] mb-3">{t("signInTitle")}</h2>
      <button data-testid="google-login-button" onClick={() => navigate("/sign-in")}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-white border border-[#C5A059] py-2.5 font-semibold text-[#1E1917] shadow-sm transition-transform duration-150 hover:-translate-y-0.5">
        <GoogleMark /> {t("loginGoogle")}
      </button>
      <div className="flex items-center gap-2 my-3 text-xs text-[#5C5248]"><span className="flex-1 h-px bg-[#C5A059]/60" />{t("or")}<span className="flex-1 h-px bg-[#C5A059]/60" /></div>
      <form onSubmit={guest} className="flex flex-col gap-2">
        <Input data-testid="guest-name-input" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder={t("guestName")} className="bg-[#FFFDF7] border-[#C5A059]" />
        <button data-testid="guest-login-button" disabled={busy || !name.trim()} className="lacquer-btn rounded-xl py-2.5 font-display font-bold tracking-widest uppercase text-sm">
          {t("playGuest")}
        </button>
      </form>
    </div>
  );
};
