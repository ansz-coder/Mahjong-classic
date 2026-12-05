import { useEffect, useState } from "react";
import { Crown } from "lucide-react";
import { usePlayer } from "@/lib/player";
import { useSettings } from "@/lib/settings";
import { ParchmentDialog } from "@/components/menu/ParchmentDialog";
import { CoinBadge } from "@/components/menu/PlayerChip";

export const LeaderboardDialog = ({ open, onClose }) => {
  const { api, player } = usePlayer();
  const { t } = useSettings();
  const [rows, setRows] = useState([]);
  useEffect(() => { if (open) api("get", "/leaderboard").then(setRows).catch(() => {}); }, [open, api]);
  return (
    <ParchmentDialog open={open} onClose={onClose} title={t("leaderboard")} testId="leaderboard-dialog">
      <div className="space-y-1.5" data-testid="leaderboard-list">
        {rows.map((r, i) => {
          const s = r.stats || {};
          const pct = s.games ? Math.round((s.wins / s.games) * 100) : 0;
          return (
            <div key={r.pid} className={`flex items-center gap-3 rounded-lg px-3 py-2 border ${r.pid === player?.pid ? "bg-[#F4A6B8]/30 border-[#D94A6B]" : "bg-[#FFFDF7] border-[#E3D5BE]"}`}>
              <span className="w-6 font-display font-black text-[#8D4E24]">{i < 3 ? <Crown size={16} className={["text-[#D4AF37]", "text-[#9CA3AF]", "text-[#B87333]"][i]} /> : i + 1}</span>
              <span className="flex-1 truncate font-semibold text-sm">{r.name}</span>
              <span className="text-xs text-[#5C5248] w-14 text-right">{pct}% · {s.wins || 0}W</span>
              <CoinBadge value={r.coins} />
            </div>
          );
        })}
      </div>
    </ParchmentDialog>
  );
};
