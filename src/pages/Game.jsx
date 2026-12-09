import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Home as HomeIcon, Settings, UserPlus, LogOut, Music, VolumeX } from "lucide-react";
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

const CHINA_NOTES = "293.66,329.63,369.99,440.0,493.88,587.33,659.25,739.99".split(",").map(Number);
const CHINA_PATTERN = "0,2,3,4,5,4,3,2,3,4,6,5,4,3,2,0".split(",").map(Number);

const HAPPY_NOTES = "261.63,293.66,329.63,392.0,440.0,523.25,587.33,659.25".split(",").map(Number);
const HAPPY_PATTERN = "0,2,4,5,4,2,3,4,5,6,5,4,3,2,1,0".split(",").map(Number);

const BG_TRACKS = {
  china: {
    label: "China Classic",
    tempo: 580,
    notes: CHINA_NOTES,
    pattern: CHINA_PATTERN,
    wave: "triangle",
    gain: 0.14,
    decay: 1.6,
  },
  happy: {
    label: "Happy Vibe",
    tempo: 350,
    notes: HAPPY_NOTES,
    pattern: HAPPY_PATTERN,
    wave: "sine",
    gain: 0.14,
    decay: 0.75,
  },
};

const roundLabel = (lang, prevailing, hand) => {
  const W = WIND_LABEL[lang] || WIND_LABEL.en;
  if (lang === "id") return `Angin ${W[prevailing]} - Tangan ${W[hand]}`;
  if (lang === "zh") return `${W[prevailing]}风圈 · ${W[hand]}局`;
  return `${W[prevailing]} Wind - ${W[hand]} Hand`;
};

const TopIcon = ({ icon: Icon, onClick, testId, label, active }) => (
  <button data-testid={testId} onClick={onClick} title={label}
    className={`felt-panel rounded-full h-8 sm:h-9 px-2.5 flex items-center gap-1.5 text-xs font-semibold transition-colors ${
      active ? "bg-[#13694A] text-[#FFD97D] ring-1 ring-[#C5A059]" : "text-[#F3E5AB] hover:bg-[#13694A]"
    }`}>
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
  const [musicMode, setMusicMode] = useState(() => localStorage.getItem("mj_bg_music") || "china");
  const audioCtxRef = useRef(null);
  const lastSeq = useRef(null);
  const gameId = useRef(null);
  const humans = useRef(null);
  const inflight = useRef(false);
  const acting = useRef(false);
  const optimistic = useRef(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const getAudioCtx = useCallback(() => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  useEffect(() => {
    localStorage.setItem("mj_bg_music", musicMode);
    if (musicMode === "off") return;

    const track = BG_TRACKS[musicMode] || BG_TRACKS.china;
    let step = 0;

    const playNote = () => {
      const ctx = getAudioCtx();
      if (!ctx || ctx.state !== "running") return;

      const idx = track.pattern[step % track.pattern.length];
      const freq = track.notes[idx] || 440;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = track.wave;
      osc.frequency.setValueAtTime(freq, now);

      gainNode.gain.setValueAtTime(0.001, now);
      gainNode.gain.exponentialRampToValueAtTime(track.gain, now + 0.04);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + track.decay);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + track.decay + 0.05);

      step += 1;
    };

    const unlock = () => { getAudioCtx(); };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);

    playNote();
    const timer = setInterval(playNote, track.tempo);

    return () => {
      clearInterval(timer);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [musicMode, getAudioCtx]);

  useEffect(() => () => {
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
    }
  }, []);

  const cycleMusic = () => {
    getAudioCtx();
    const order = ["china", "happy", "off"];
    const next = order[(order.indexOf(musicMode) + 1) % order.length];
    setMusicMode(next);
    const msg =
      next === "china"
        ? "🎋 Music: Classic China (Guzheng)"
        : next === "happy"
        ? "🎶 Music: Happy English Vibe"
        : "🔇 Background Music Off";
    toast(msg, { duration: 2000 });
  };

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
  useEffect(() => { preloadSpeech("0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33".split(",").map(Number).map(tileSpeech).concat(Object.values(ACTION_SPEECH))); }, []);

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
      seats: s.seats.map((x, i) => (i === seat ? { ...x, discards: x.discards.concat(id), hand_count: x.hand_count - 1 } : x)),
      me: { ...s.me, hand: s.me.hand.filter((h) => h !== id), drawn: null, my_turn: false, options: {}, suggest: null },
    }));
    act("discard", { tile: id });
  };

  const onTile = (id) => {
    getAudioCtx();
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
