import { useEffect, useState } from "react";
import { usePlayer } from "@/lib/player";
import { useSettings } from "@/lib/settings";
import { FAN_VALUES } from "@/lib/i18n";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ParchmentDialog } from "@/components/menu/ParchmentDialog";

const Stat = ({ label, value, testId }) => (
  <div className="rounded-xl bg-[#FFFDF7] border border-[#E3D5BE] p-3">
    <p className="text-xs text-[#5C5248]">{label}</p>
    <p data-testid={testId} className="font-display text-2xl font-black text-[#5A2E12]">{value}</p>
  </div>
);

const RARE = ["thirteen_orphans", "nine_gates", "heavenly_hand", "all_honors", "big_four_winds", "big_three_dragons",
  "four_step_triplets", "pure_one_suit", "small_four_winds", "small_three_dragons", "seven_pairs", "mixed_one_suit",
  "all_pongs", "three_step_triplets", "twin_edge_sequences", "pure_straight", "all_chows", "flower_set", "kong_replacement", "last_tile"];

export const StatsDialog = ({ open, onClose }) => {
  const { api } = usePlayer();
  const { t, fan } = useSettings();
  const [me, setMe] = useState(null);
  useEffect(() => { if (open) api("get", "/me").then(setMe).catch(() => {}); }, [open, api]);
  const s = me?.stats || {};
  const pct = s.games ? ((s.wins / s.games) * 100).toFixed(1) : "0.0";

  return (
    <ParchmentDialog open={open} onClose={onClose} title={t("statistics")} testId="stats-dialog" wide>
      <Tabs defaultValue="wl">
        <TabsList className="bg-[#E9DCC0] w-full grid grid-cols-3 h-auto">
          <TabsTrigger data-testid="stats-tab-winlost" value="wl" className="text-xs sm:text-sm">{t("winLost")}</TabsTrigger>
          <TabsTrigger data-testid="stats-tab-topscore" value="top" className="text-xs sm:text-sm">{t("topScore")}</TabsTrigger>
          <TabsTrigger data-testid="stats-tab-hands" value="hands" className="text-xs sm:text-sm">{t("completeHands")}</TabsTrigger>
        </TabsList>
        <TabsContent value="wl" className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
          <Stat label={t("totalGames")} value={s.games || 0} testId="stat-total-games" />
          <Stat label={t("wins")} value={s.wins || 0} testId="stat-wins" />
          <Stat label={t("loses")} value={s.loses || 0} testId="stat-loses" />
          <Stat label={t("wastes")} value={s.wastes || 0} testId="stat-wastes" />
          <Stat label={t("winPct")} value={`${pct}%`} testId="stat-win-pct" />
          <Stat label={t("zimo")} value={s.zimo || 0} testId="stat-zimo" />
          <Stat label={t("chucks")} value={s.chucks || 0} testId="stat-chucks" />
        </TabsContent>
        <TabsContent value="top" className="mt-3 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {["0", "4", "8"].map((k) => (
              <Stat key={k} label={t(`points${k}`)} value={me?.top?.[k] ?? "—"} testId={`top-score-${k}`} />
            ))}
          </div>
          <p className="font-serif-ui text-lg font-bold text-[#5A2E12]">{t("scoreRecord")}</p>
          <div className="space-y-1.5 max-h-56 overflow-y-auto scroll-thin" data-testid="score-records">
            {!me?.records?.length && <p className="text-sm text-[#5C5248]">{t("noRecords")}</p>}
            {[...(me?.records || [])].reverse().map((r, i) => (
              <div key={i} className="flex justify-between gap-3 rounded-lg bg-[#FFFDF7] border border-[#E3D5BE] px-3 py-1.5 text-sm">
                <span className="text-[#1E1917]">{r.items.map(([n, v]) => `${fan(n)} ${v}`).join(" · ")}</span>
                <span className="font-display font-bold text-[#9A2A22] shrink-0">{r.fan} {t("points")}</span>
              </div>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="hands" className="mt-3 grid sm:grid-cols-2 gap-1.5" data-testid="complete-hands-list">
          {RARE.map((k) => (
            <div key={k} className="flex justify-between rounded-lg bg-[#FFFDF7] border border-[#E3D5BE] px-3 py-1.5 text-sm">
              <span>{fan(k)} <span className="text-xs text-[#8D4E24]">({FAN_VALUES[k]})</span></span>
              <span className="font-display font-bold text-[#5A2E12]">{me?.hands?.[k] || 0} {t("times")}</span>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </ParchmentDialog>
  );
};
