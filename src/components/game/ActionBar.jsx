import { useEffect, useState } from "react";
import { useSettings } from "@/lib/settings";
import { Tile } from "@/components/game/Tile";

const STYLE = {
  chi: { bg: "#B8860B", border: "#FFE8A3" }, pong: { bg: "#1E5F74", border: "#99DBF5" },
  kong: { bg: "#6A2C70", border: "#F3B5FF" }, hu: { bg: "#A81D1D", border: "#FFB8B8" }, pass: { bg: "#4A4A4A", border: "#8E8E8E" },
};

const Btn = ({ kind, label, onClick, children }) => (
  <button data-testid={`action-${kind}-button`} onClick={onClick} className="action-btn flex items-center gap-1.5"
    style={{ background: STYLE[kind].bg, borderColor: STYLE[kind].border, "--glow": STYLE[kind].border }}>
    {label}{children}
  </button>
);

export const ActionBar = ({ state, onAct }) => {
  const { t } = useSettings();
  const me = state.me;
  const opts = me.options || {};
  const [hidden, setHidden] = useState(false);
  const [chiPick, setChiPick] = useState(false);
  const key = `${state.seq}-${state.phase}`;
  useEffect(() => { setHidden(false); setChiPick(false); }, [key]);

  const claim = state.phase === "claim";
  const has = Object.keys(opts).length > 0;
  if (!has || hidden) return null;
  const lastT = state.last_discard ? Math.floor(state.last_discard.tile / 4) : null;

  if (chiPick) {
    return (
      <div className="flex flex-col gap-1.5 items-end" data-testid="chi-options">
        {opts.chi.map((st) => (
          <button key={st} data-testid={`chi-option-${st}`} onClick={() => onAct("chi", { start: st })}
            className="felt-panel rounded-lg p-1 flex gap-[1px] hover:-translate-y-1 transition-transform">
            {[st, st + 1, st + 2].map((x) => <Tile key={x} type={x} size="sm" highlight={x === lastT} />)}
          </button>
        ))}
        <Btn kind="pass" label={t("cancel")} onClick={() => setChiPick(false)} />
      </div>
    );
  }

  return (
    <div className="flex flex-col-reverse gap-1.5 items-end" data-testid="action-bar">
      {claim && state.deadline_in != null && (
        <span className="font-display text-xs text-[#F3E5AB] felt-panel rounded-full px-2 py-1" data-testid="claim-countdown">{state.deadline_in}{t("seconds")}</span>
      )}
      {opts.hu && <Btn kind="hu" label={`${t("hu")}!`} onClick={() => onAct("hu")}><span className="text-[10px] opacity-80">{opts.hu.fan}</span></Btn>}
      {opts.kong && (claim
        ? <Btn kind="kong" label={t("kong")} onClick={() => onAct("kong")} />
        : opts.kong.map((k) => <Btn key={k} kind="kong" label={t("kong")} onClick={() => onAct("kong", { t: k })}><Tile type={k} size="xs" /></Btn>))}
      {opts.pong && <Btn kind="pong" label={t("pong")} onClick={() => onAct("pong")} />}
      {opts.chi && <Btn kind="chi" label={t("chi")} onClick={() => (opts.chi.length > 1 ? setChiPick(true) : onAct("chi", { start: opts.chi[0] }))} />}
      <Btn kind="pass" label={t("pass")} onClick={() => (claim ? onAct("pass") : setHidden(true))} />
    </div>
  );
};
