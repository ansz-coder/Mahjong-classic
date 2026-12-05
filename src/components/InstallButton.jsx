import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { useSettings } from "@/lib/settings";

let deferred = null;
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; });
}

export const InstallButton = ({ className = "" }) => {
  const { t } = useSettings();
  const [installed, setInstalled] = useState(() => window.matchMedia?.("(display-mode: standalone)").matches);
  useEffect(() => {
    const on = () => setInstalled(true);
    window.addEventListener("appinstalled", on);
    return () => window.removeEventListener("appinstalled", on);
  }, []);
  if (installed) return null;
  const install = async () => {
    if (deferred) {
      deferred.prompt();
      await deferred.userChoice;
      deferred = null;
    } else {
      toast(t("install"), { description: t("installHelp") });
    }
  };
  return (
    <button data-testid="install-pwa-button" onClick={install} className={`lacquer-btn jade rounded-full px-4 py-2 text-xs sm:text-sm font-semibold flex items-center gap-2 ${className}`}>
      <Download size={16} /> {t("install")}
    </button>
  );
};
