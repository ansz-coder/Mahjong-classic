import { useEffect, useState } from "react";
import { Smartphone } from "lucide-react";
import { useSettings } from "@/lib/settings";

export const RotateNotice = () => {
  const { t } = useSettings();
  const check = () => window.innerHeight > window.innerWidth && window.innerWidth < 820;
  const [portrait, setPortrait] = useState(check);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    const on = () => setPortrait(check());
    window.addEventListener("resize", on);
    window.addEventListener("orientationchange", on);
    return () => { window.removeEventListener("resize", on); window.removeEventListener("orientationchange", on); };
  }, []);
  if (!portrait || dismissed) return null;
  return (
    <div data-testid="rotate-notice" className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(7,50,35,0.92)] backdrop-blur-md p-6">
      <div className="parchment-dialog rounded-2xl p-6 text-center max-w-xs float-in">
        <Smartphone className="phone-anim mx-auto mb-4 text-[#8D4E24]" size={56} />
        <p className="font-display text-lg font-bold text-[#5A2E12]">{t("rotate")}</p>
        <p className="text-sm text-[#5C5248] mt-2">{t("rotateSub")}</p>
        <button data-testid="rotate-notice-dismiss" onClick={() => setDismissed(true)} className="mt-4 text-xs underline text-[#8D4E24]">OK</button>
      </div>
    </div>
  );
};
