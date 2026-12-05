import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { usePlayer, errMsg } from "@/lib/player";
import { useSettings } from "@/lib/settings";
import { ParchmentDialog, ChoicePills } from "@/components/menu/ParchmentDialog";

export const PlaySetupDialog = ({ open, onClose }) => {
  const { api } = usePlayer();
  const { t, settings, update } = useSettings();
  const navigate = useNavigate();
  const [ptw, setPtw] = useState(settings.ptw ?? 0);
  const [diff, setDiff] = useState(settings.difficulty ?? "hard");
  const [busy, setBusy] = useState(false);

  const start = async () => {
    setBusy(true);
    try {
      update({ ptw, difficulty: diff });
      const r = await api("post", "/rooms", { points_to_win: ptw, difficulty: diff, interval: settings.interval });
      navigate(`/game/${r.code}`);
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <ParchmentDialog open={open} onClose={onClose} title={t("play")} testId="play-setup-dialog">
      <div className="space-y-5">
        <div>
          <p className="font-serif-ui text-lg font-bold text-[#5A2E12] mb-2">{t("pointsToWin")}</p>
          <ChoicePills testPrefix="points-to-win" value={ptw} onChange={setPtw}
            options={[{ value: 0, label: t("points0") }, { value: 4, label: t("points4") }, { value: 8, label: t("points8") }]} />
        </div>
        <div>
          <p className="font-serif-ui text-lg font-bold text-[#5A2E12] mb-2">{t("difficulty")}</p>
          <ChoicePills testPrefix="difficulty" value={diff} onChange={setDiff}
            options={[{ value: "easy", label: t("easy") }, { value: "hard", label: t("hard") }]} />
        </div>
        <button data-testid="start-game-button" disabled={busy} onClick={start}
          className="lacquer-btn w-full rounded-xl py-3 font-display font-bold tracking-widest uppercase">{t("start")}</button>
      </div>
    </ParchmentDialog>
  );
};
