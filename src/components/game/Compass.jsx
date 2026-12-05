import { WIND_CHARS } from "@/lib/tiles";
import { useSettings } from "@/lib/settings";

const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

export const Die = ({ value, rolling, testId }) => (
  <div className={`die ${rolling ? "rolling" : ""}`} data-testid={testId}>
    {Array.from({ length: 9 }).map((_, i) =>
      PIPS[value].includes(i) ? <span key={i} className={value === 1 || value === 4 ? "red" : ""} /> : <i key={i} />
    )}
  </div>
);

export const Compass = ({ state, positions }) => {
  const { t } = useSettings();
  const rolling = state.phase === "dice";
  const place = { bottom: "bottom-[3%] left-1/2 -translate-x-1/2", top: "top-[3%] left-1/2 -translate-x-1/2",
    left: "left-[4%] top-1/2 -translate-y-1/2", right: "right-[4%] top-1/2 -translate-y-1/2" };
  return (
    <div data-testid="table-compass" className="relative rounded-2xl bg-[#0A3B2A] border-2 border-[#C5A059]/70 shadow-[inset_0_0_24px_rgba(0,0,0,0.6)]"
      style={{ width: "clamp(72px, min(13vw, 20vh), 160px)", height: "clamp(72px, min(13vw, 20vh), 160px)" }}>
      {Object.entries(positions).map(([pos, seatIdx]) => {
        const s = state.seats[seatIdx];
        const active = state.turn === seatIdx && state.phase === "play";
        return (
          <span key={pos} className={`absolute ${place[pos]} font-cjk font-black text-[11px] lg:text-base leading-none transition-colors duration-300
            ${active ? "text-[#D4AF37] drop-shadow-[0_0_6px_rgba(212,175,55,0.9)]" : s.dealer ? "text-[#FFB8B8]" : "text-[#C5A059]/70"}`}>
            {WIND_CHARS[s.wind]}
          </span>
        );
      })}
      <div className="absolute inset-x-[23%] inset-y-[21%] flex flex-col items-center justify-center gap-0.5 rounded-lg bg-[#073223]/80 border border-[#C5A059]/40">
        {rolling || state.phase === "dice" ? (
          <div className="flex gap-1.5">
            <Die value={state.dice[0]} rolling testId="die-0" />
            <Die value={state.dice[1]} rolling testId="die-1" />
          </div>
        ) : (
          <>
            <span className="text-[7px] lg:text-[10px] uppercase tracking-wider text-[#C5A059] leading-none">{t("wall")}</span>
            <span data-testid="wall-count" className="font-display font-black text-base lg:text-3xl text-[#F3E5AB] leading-none">{state.wall_count}</span>
            <span className="text-[7px] lg:text-[10px] text-[#C5A059] font-display leading-none">{state.round + 1}/16</span>
          </>
        )}
      </div>
    </div>
  );
};
