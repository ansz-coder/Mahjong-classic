import { createContext, useContext, useEffect, useState } from "react";
import { STR, FAN } from "@/lib/i18n";
import { setMasterVolume } from "@/lib/sound";

const KEY = "mj13_settings";
const DEFAULTS = { volume: 70, interval: 1000, suggest: true, lang: "id", numMode: "chinese", voice: true };
const Ctx = createContext(null);

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(() => ({ ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") }));
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(settings));
    setMasterVolume(settings.volume / 100);
  }, [settings]);
  const update = (patch) => setSettings((s) => ({ ...s, ...patch }));
  const t = (k) => STR[settings.lang]?.[k] ?? STR.en[k] ?? k;
  const fan = (k) => FAN[settings.lang]?.[k] ?? FAN.en[k] ?? k;
  return <Ctx.Provider value={{ settings, update, t, fan }}>{children}</Ctx.Provider>;
};

export const useSettings = () => useContext(Ctx);
