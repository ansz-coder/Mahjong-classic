import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Home as HomeIcon, Settings, UserPlus, LogOut } from "lucide-react";
import { toast } from "sonner";
import { usePlayer, errMsg } from "@/lib/player";
import { useSettings } from "@/lib/settings";
import { WIND_LABEL } from "@/lib/i18n";
import { sfx, speak, preloadSpeech } from "@/lib/sound";
import { tileSpeech, tileType, ACTION_SPEECH } from "@/lib/tiles";
import { OpponentSeat, River } from "@/components/game/Seat";
import { Compass } from "@/components/game/Compass";
import { ActionBar } from "@/components/game/ActionBar";
import { MyHand } from "@/components/game/MyHand";
import { ResultOverlay } from "@/components/game/ResultOverlay";
import { InviteDialog } from "@/components/game/InviteDialog";
import { SettingsDialog } from "@/components/menu/SettingsDialog";

const roundLabel = (lang, prevailing, hand) => {
  const W = WIND_LABEL[lang] || WIND_LABEL.en;
  if (lang === "id") return `Angin ${W[prevailing]} - Tangan ${W[hand]}`;
  if (lang === "zh") return `${W[prevailing]}风圈 · ${W[hand]}局`;
  return `${W[prevailing]} Wind - ${W[hand]} Hand`;
};

const TopIcon = ({ icon: Icon, onClick, testId, label }) => (
  <button data-testid={testId} onClick={onClick} title={label}
    className="felt-panel rounded-full h-8 sm:h-9 px-2.5 flex items-center gap-1.5 text-[#F3E5AB] text-xs font-semibold hover:bg-[#13694A] transition-colors">
    <Icon size={15} /><span className="hidden lg:inline whitespace-nowrap">{label}</span>
  </button>
);

export default function Game() {
  const { code } = useParams();
  const { player, loading, api, refresh } = usePlayer();
  const { t, settings } = useSettings();
  const navigate = useNavigate();
  const [state, setState] = useState(null);
  const [selected, setSelected] = useState(null);
  const [dlg, setDlg] = useState(null);
  const lastSeq = useRef(null);
  const gameId = useRef(null);
  const humans = useRef(null);
  const inflight = useRef(false);
  const acting = useRef(false);
  const optimistic = useRef(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const announceJoins = useCallback((s) => {
    const now = s.seats.filter((x) => x.kind === "human").map((x) => x.pid);
    if (humans.current) {
      s.seats.filter((x) => x.kind === "human" && !humans.current.includes(x.pid) && x.pid !== player?.pid).forEach((x) => {
        sfx.bell();
        toast.success(`${x.name} ${t("friendJoined")}`, { duration: 4000 });
      });
    }
    humans.current = now;
  }, [t, player]);

  const playEvents = useCallback((s) => {
    if (gameId.current && s.game_id !== gameId.current) toast(t("newGameStarted"));
    gameId.current = s.game_id;
    announceJoins(s);
    if (lastSeq.current == null) { lastSeq.current = s.seq; return; }
    const fresh = s.events.filter((e) => e.seq > lastSeq.current);
    lastSeq.current = s.seq;
    const voice = settingsRef.current.voice;
    fresh.forEach((e) => {
      const wind = e.seat != null ? s.seats[e.seat].wind : 0;
      if (e.type === "discard") {
        const o = optimistic.current;
        if (o && e.seat === o.seat && e.tile === o.type) { optimistic.current = null; return; }
        sfx.clack(); voice && speak(tileSpeech(e.tile), wind);
      }
      else if (["chi", "pong", "kong"].includes(e.type)) { sfx.clack(); voice && speak(ACTION_SPEECH[e.type], wind); }
      else if (e.type === "hu") { sfx.gong(); voice && speak(ACTION_SPEECH.hu, wind); }
      else if (e.type === "dice") sfx.dice();
      else if (e.type === "flower") sfx.chime();
      else if (e.type === "draw" && e.seat === s.me.seat) sfx.tap();
    });
  }, [t, announceJoins]);

  // Ignore stale responses so old events are never replayed (prevents repeated voice calls).
  const apply = useCallback((s) => {
    if (lastSeq.current != null && s.seq < lastSeq.current && s.game_id === gameId.current) return;
    playEvents(s);
    setState(s);
  }, [playEvents]);

  const poll = useCallback(async () => {
    if (inflight.current || acting.current) return;
    inflight.current = true;
    try {
      const s = await api("get", `/rooms/${code}/state`);
      if (!acting.current) apply(s);
    } catch (e) {
      const st = e?.response?.status;
      if (st === 403) {
        try { await api("post", `/rooms/${code}/join`); } catch (je) { toast.error(errMsg(je)); navigate("/"); }
      } else if (st === 404) { toast.error(errMsg(e)); navigate("/"); }
    } finally { inflight.current = false; }
  }, [api, code, apply, navigate]);

  useEffect(() => {
    if (loading) return;
    if (!player) { navigate(`/?room=${code}`); return; }
    poll();
    const id = setInterval(poll, 700);
    return () => clearInterval(id);
  }, [player, loading, poll, code, navigate]);

  useEffect(() => () => { refresh(); }, []); // eslint-disable-line
  useEffect(() => { preloadSpeech([...Array(34).keys()].map(tileSpeech).concat(Object.values(ACTION_SPEECH))); }, []);

  const act = async (type, extra = {}) => {
    acting.current = true;
    try {
      const s = await api("post", `/rooms/${code}/action`, { type, ...extra });
      apply(s);
      setSelected(null);
    } catch (e) {
      optimistic.current = null;
      toast.error(errMsg(e));
      acting.current = false;
      poll();
    } finally { acting.current = false; }
  };

  const discardNow = (id) => {
    if (!state?.me?.my_turn) return;
    const seat = state.me.seat;
    const type = tileType(id);
    optimistic.current = { seat, type };
    sfx.clack();
    settingsRef.current.voice && speak(tileSpeech(type), state.seats[seat].wind);
    setSelected(null);
    setState((s) => ({
      ...s,
      last_discard: { seat, tile: id },
      seats: s.seats.map((x, i) => (i === seat ? { ...x, discards: [...x.discards, id], hand_count: x.hand_count - 1 } : x)),
      me: { ...s.me, hand: s.me.hand.filter((h) => h !== id), drawn: null, my_turn: false, options: {}, suggest: null },
    }));
    act("discard", { tile: id });
  };

  const onTile = (id) => {
    if (selected === id) discardNow(id);
    else { setSelected(id); sfx.tap(); }
  };

  const leave = async () => {
    try { await api("post", `/rooms/${code}/leave`); } catch {}
    navigate("/");
  };

  const setIntervalRoom = (v) => {
    if (state && state.host === player?.pid) act("set_interval", { interval: v });
  };

  if (!state) {
    return <div className="teak-frame h-[100dvh]"><div className="velvet h-full rounded-xl flex items-center justify-center font-display text-[#F3E5AB]">{t("loading")}</div></div>;
  }

  const me = state.me.seat;
  const pos = { bottom: me, right: (me + 1) % 4, top: (me + 2) % 4, left: (me + 3) % 4 };
  const lastId = state.last_discard?.tile;
  const isTurn = (i) => state.turn === i && state.phase === "play";

  return (
    <div className="teak-frame h-[100dvh] w-full overflow-hidden" data-testid="game-table">
      <div className="velvet relative h-full w-full rounded-xl overflow-hidden">
        <div className="absolute top-1.5 left-2 right-2 flex items-center justify-between gap-2 z-20">
          <div className="flex items-center gap-2">
            <TopIcon icon={HomeIcon} testId="game-menu-button" label={t("backMenu")} onClick={() => navigate("/")} />
            <div className="felt-panel rounded-full px-3 h-8 sm:h-9 flex items-center gap-3 text-[11px] sm:text-xs text-[#F3E5AB]">
              <span data-testid="round-indicator" className="font-display font-bold whitespace-nowrap">{roundLabel(settings.lang, state.prevailing, state.round % 4)}</span>
              <span className="text-[#C5A059] hidden lg:inline whitespace-nowrap">{t("pointsToWin")}: {state.settings.points_to_win}</span>
              <span className="text-[#C5A059]">#{state.code}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <TopIcon icon={UserPlus} testId="invite-friend-button" label={t("invite")} onClick={() => setDlg("invite")} />
            <TopIcon icon={Settings} testId="game-settings-button" label={t("settings")} onClick={() => setDlg("settings")} />
            <TopIcon icon={LogOut} testId="leave-table-button" label={t("leave")} onClick={leave} />
          </div>
        </div>

        <div className="absolute top-[42px] left-[13%] right-[13%] z-10 flex justify-start">
          <OpponentSeat seat={state.seats[pos.top]} isTurn={isTurn(pos.top)} position="top" />
        </div>
        <div className="absolute left-[0.5%] top-[46%] -translate-y-1/2 z-10 w-[11%]">
          <OpponentSeat seat={state.seats[pos.left]} isTurn={isTurn(pos.left)} position="left" />
        </div>
        <div className="absolute right-[0.5%] top-[46%] -translate-y-1/2 z-10 w-[11%]">
          <OpponentSeat seat={state.seats[pos.right]} isTurn={isTurn(pos.right)} position="right" />
        </div>

        <div data-testid="discard-pool" className="absolute left-[12%] right-[12%] top-[max(18%,70px)] bottom-[max(25%,94px)] grid grid-cols-[1fr_auto_1fr] grid-rows-[auto_1fr_auto] gap-x-3 gap-y-1.5 items-center">
          <River tiles={state.seats[pos.top].discards} lastId={lastId} testId="river-top" cols={12} max={24} className="col-span-3 justify-center" />
          <River tiles={state.seats[pos.left].discards} lastId={lastId} testId="river-left" cols={6} max={24} className="justify-end self-center" />
          <Compass state={state} positions={pos} />
          <River tiles={state.seats[pos.right].discards} lastId={lastId} testId="river-right" cols={6} max={24} className="justify-start self-center" />
          <River tiles={state.seats[pos.bottom].discards} lastId={lastId} testId="river-bottom" cols={12} max={24} className="col-span-3 justify-center" />
        </div>

        <div className="absolute bottom-1.5 left-2 right-2 z-20 flex items-end justify-between gap-2">
          <MyHand state={state} selected={selected} onTile={onTile} onSwipe={discardNow} />
        </div>
        <div className="absolute right-1 bottom-[max(26%,98px)] z-30">
          <ActionBar state={state} onAct={act} />
        </div>

        <ResultOverlay state={state} onNext={() => act("next_round")} onMenu={() => navigate("/")} />
      </div>
      <InviteDialog open={dlg === "invite"} onClose={() => setDlg(null)} state={state} />
      <SettingsDialog open={dlg === "settings"} onClose={() => setDlg(null)} onIntervalCommit={setIntervalRoom} />
    </div>
  );
}
