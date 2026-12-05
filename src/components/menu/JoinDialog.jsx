import { useState } from "react";
import { useSettings } from "@/lib/settings";
import { Input } from "@/components/ui/input";
import { ParchmentDialog } from "@/components/menu/ParchmentDialog";

export const JoinDialog = ({ open, onClose, onJoin }) => {
  const { t } = useSettings();
  const [code, setCode] = useState("");
  const submit = (e) => { e.preventDefault(); if (code.trim().length >= 4) onJoin(code); };
  return (
    <ParchmentDialog open={open} onClose={onClose} title={t("join")} testId="join-room-dialog">
      <form onSubmit={submit} className="space-y-4">
        <label className="font-serif-ui text-lg font-bold text-[#5A2E12]">{t("roomCode")}</label>
        <Input data-testid="room-code-input" value={code} maxLength={8} onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder={t("enterCode")} className="bg-[#FFFDF7] border-[#C5A059] font-display tracking-[0.4em] text-lg text-center uppercase" />
        <button data-testid="join-room-submit" className="lacquer-btn w-full rounded-xl py-3 font-display font-bold tracking-widest uppercase">{t("joinBtn")}</button>
      </form>
    </ParchmentDialog>
  );
};
