import { LogOut, Gift } from "lucide-react";
import { toast } from "sonner";
import { usePlayer, errMsg } from "@/lib/player";
import { useSettings } from "@/lib/settings";

export const CoinBadge = ({ value, testId, dark }) => (
  <span data-testid={testId} className={`inline-flex items-center gap-1.5 font-display font-bold ${dark ? "text-[#F3E5AB]" : "text-[#5A2E12]"}`}>
    <span className="icon-coin w-4 h-4 rounded-full inline-block" />
    {Number(value || 0).toLocaleString()}
  </span>
);

export const PlayerChip = () => {
  const { player, api, refresh, logout } = usePlayer();
  const { t } = useSettings();
  const today = new Date().toISOString().slice(0, 10);
  const canClaim = player.coins < 1000 && player.last_claim !== today;

  const claim = async () => {
    try {
      await api("post", "/me/daily");
      toast.success(t("claimed"));
      refresh();
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div data-testid="player-chip" className="inline-flex flex-wrap items-center gap-3 rounded-full bg-[#FFF9EC]/85 border border-[#C5A059] pl-1.5 pr-3 py-1.5 shadow-md">
      <span className="w-8 h-8 rounded-full bg-[#9A2A22] text-[#F3E5AB] font-cjk font-bold flex items-center justify-center">
        {player.name?.[0]?.toUpperCase()}
      </span>
      <span data-testid="player-name" className="font-semibold text-sm text-[#1E1917] max-w-[140px] truncate">{player.name}</span>
      <CoinBadge value={player.coins} testId="player-coins" />
      {canClaim && (
        <button data-testid="daily-claim-button" onClick={claim} className="lacquer-btn jade rounded-full px-3 py-1 text-xs flex items-center gap-1">
          <Gift size={14} /> {t("dailyClaim")}
        </button>
      )}
      <button data-testid="logout-button" onClick={logout} title={t("logout")} className="text-[#8D4E24] hover:text-[#9A2A22] transition-colors">
        <LogOut size={16} />
      </button>
    </div>
  );
};
