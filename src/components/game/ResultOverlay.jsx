import { useEffect, useState } from "react";
import { useSettings } from "@/lib/settings";
import { Tile } from "@/components/game/Tile";
import { Melds } from "@/components/game/Seat";
import { tileType } from "@/lib/tiles";

const Countdown = ({ seq }) => {
  const [n, setN] = useState(14);
  useEffect(() => { setN(14); const id = setInterval(() => setN((x) => Math.max(0, x - 1)), 1000); return () => clearInterval(id); }, [seq]);
  return <span className="opacity-70 text-xs ml-1">({n})</span>;
};

export const ResultOverlay = ({ state, onNext, onMenu }) => {
  const { t, fan } = useSettings();
  const r = state.result;
  const ended = state.phase === "game_end";
  if (state.phase !== "round_end" && !ended) return null;
  const winner = r?.type === "win" ? state.seats[r.winner] : null;
  const ranking = [...state.seats].sort((a, b) => b.score - a.score);

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-[rgba(7,50,35,0.55)] backdrop-blur-[3px] p-3" data-testid="result-overlay">
      <div className="parchment-dialog rounded-2xl p-3 sm:p-5 w-full max-w-2xl max-h-full overflow-y-auto scroll-thin float-in">
        {ended ? (
          <>
            <h2 className="font-display text-xl sm:text-2xl font-black text-[#5A2E12]">{t("gameOver")}</h2>
            <div className="mt-3 space-y-1.5" data-testid="final-scores">
              {ranking.map((s, i) => (
                <div key={s.seat} className="flex justify-between rounded-lg bg-[#FFFDF7] border border-[#E3D5BE] px-3 py-1.5 text-sm">
                  <span className="font-semibold">{i + 1}. {s.name}</span>
                  <span className="font-display font-bold text-[#9A2A22]">{s.score > 0 ? "+" : ""}{s.score}</span>
                </div>
              ))}
            </div>
          </>
        ) : winner ? (
          <>
            <h2 className="font-display text-lg sm:text-2xl font-black text-[#9A2A22]" data-testid="result-title">
              {winner.name} — {t("hu")}! {r.zimo ? t("selfDrawn") : `${t("wonFrom")} ${state.seats[r.from].name}`}
            </h2>
            <div className="flex flex-wrap items-end gap-2 mt-3 p-2 rounded-xl bg-[#0D4D36]">
              <div className="flex gap-[1px]">{(winner.hand || []).map((id) => <Tile key={id} type={tileType(id)} size="md" highlight={tileType(id) === r.tile} />)}</div>
              <Melds melds={winner.melds} size="md" />
            </div>
            <div className="grid sm:grid-cols-2 gap-1 mt-3" data-testid="result-fan-list">
              {r.items.map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm rounded bg-[#FFFDF7] border border-[#E3D5BE] px-2 py-1">
                  <span>{fan(k)}</span><span className="font-display font-bold">{v}</span>
                </div>
              ))}
            </div>
            <p className="font-display text-lg font-black text-[#5A2E12] mt-2" data-testid="result-total">{t("total")}: {r.fan} {t("points")}</p>
          </>
        ) : (
          <h2 className="font-display text-xl font-black text-[#5A2E12]" data-testid="result-title">{t("drawRound")}</h2>
        )}
        {!ended && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mt-3">
            {state.seats.map((s, i) => (
              <div key={i} className="rounded-lg bg-[#FFFDF7] border border-[#E3D5BE] px-2 py-1 text-xs">
                <p className="truncate font-semibold">{s.name}</p>
                <p className={`font-display font-bold ${r.deltas[i] >= 0 ? "text-[#167A45]" : "text-[#A81D1D]"}`}>{r.deltas[i] > 0 ? "+" : ""}{r.deltas[i]}</p>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-2 mt-4 justify-end">
          <button data-testid="result-menu-button" onClick={onMenu} className="lacquer-btn teak rounded-xl px-4 py-2 text-sm font-bold">{t("backMenu")}</button>
          <button data-testid="result-next-button" onClick={onNext} className="lacquer-btn rounded-xl px-5 py-2 text-sm font-bold">
            {ended ? t("newGame") : t("nextRound")}{!ended && <Countdown seq={state.seq} />}
          </button>
        </div>
      </div>
    </div>
  );
};
