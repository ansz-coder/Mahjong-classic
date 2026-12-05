import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Settings, BookOpen, Trophy, Play, RotateCcw, DoorOpen, BarChart3 } from "lucide-react";
import { toast } from "sonner";
import { usePlayer, errMsg } from "@/lib/player";
import { useSettings } from "@/lib/settings";
import { InstallButton } from "@/components/InstallButton";
import { LoginPanel } from "@/components/menu/LoginPanel";
import { PlayerChip } from "@/components/menu/PlayerChip";
import { PlaySetupDialog } from "@/components/menu/PlaySetupDialog";
import { JoinDialog } from "@/components/menu/JoinDialog";
import { SettingsDialog } from "@/components/menu/SettingsDialog";
import { StatsDialog } from "@/components/menu/StatsDialog";
import { InstructionsDialog } from "@/components/menu/InstructionsDialog";
import { LeaderboardDialog } from "@/components/menu/LeaderboardDialog";
import { Tile } from "@/components/game/Tile";

const PENDING = "mj13_pending_room";

const Petals = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
    {Array.from({ length: 9 }).map((_, i) => (
      <span key={i} className="petal" style={{ left: `${20 + i * 9}%`, animationDuration: `${11 + (i % 4) * 3}s`, animationDelay: `${i * 1.7}s` }} />
    ))}
  </div>
);

const MenuButton = ({ icon: Icon, label, onClick, testId, variant = "", disabled, delay }) => (
  <button data-testid={testId} onClick={onClick} disabled={disabled} style={{ animationDelay: `${delay}ms` }}
    className={`lacquer-btn ${variant} float-in w-full rounded-xl px-5 py-2.5 sm:py-3 short:py-[7px] short:text-[13px] flex items-center gap-3 font-display text-sm sm:text-base font-bold tracking-widest uppercase`}>
    <Icon size={18} className="shrink-0" /> <span className="truncate">{label}</span>
  </button>
);

const IconButton = ({ icon: Icon, label, onClick, testId }) => (
  <button data-testid={testId} onClick={onClick} className="group flex flex-col items-center gap-1 text-[#5A2E12]">
    <span className="w-10 h-10 sm:w-12 sm:h-12 short:w-9 short:h-9 rounded-full bg-[#5A2E12] text-[#F3E5AB] border-2 border-[#C5A059] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:-translate-y-1">
      <Icon size={20} />
    </span>
    <span className="text-[11px] sm:text-xs short:text-[10px] font-semibold leading-none">{label}</span>
  </button>
);

export default function Home() {
  const { player, loading, api } = usePlayer();
  const { t } = useSettings();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [dlg, setDlg] = useState(null);
  const roomParam = params.get("room");

  useEffect(() => { if (roomParam) sessionStorage.setItem(PENDING, roomParam.toUpperCase()); }, [roomParam]);

  const joinRoom = async (code) => {
    try {
      const r = await api("post", `/rooms/${code.trim().toUpperCase()}/join`);
      sessionStorage.removeItem(PENDING);
      navigate(`/game/${r.code}`);
    } catch (e) {
      sessionStorage.removeItem(PENDING);
      setParams({});
      toast.error(errMsg(e));
    }
  };

  useEffect(() => {
    const pending = sessionStorage.getItem(PENDING);
    if (player && pending) joinRoom(pending);
  }, [player]); // eslint-disable-line

  const resume = () => (player?.last_room ? navigate(`/game/${player.last_room}`) : toast(t("cantResume")));

  return (
    <div className="parchment-screen relative h-[100dvh] w-full overflow-hidden" data-testid="main-menu">
      <div className="wood-frame absolute inset-0 pointer-events-none z-10" />
      <Petals />
      <div className="relative z-0 h-full w-full grid grid-cols-1 md:grid-cols-[1.15fr_1fr] landscape:grid-cols-[1.15fr_1fr] gap-4 sm:gap-8 px-[5vw] py-[5vh] short:py-[4.5vh] overflow-y-auto">
        <div className="flex flex-col justify-center gap-3 short:gap-2 min-h-0 float-in" data-testid="menu-left-column">
          <div className="flex items-end gap-3">
            <div className="flex gap-1 -rotate-6">
              <Tile type={31} size="logo" /><Tile type={32} size="logo" />
            </div>
            <span className="font-brush text-4xl sm:text-5xl short:text-3xl text-[#C81E1E] leading-none">麻将</span>
          </div>
          <div>
            <h1 className="font-display font-black text-[#3B1A0A] text-3xl sm:text-4xl lg:text-6xl short:text-[26px] tracking-wide leading-tight drop-shadow-[0_1px_0_rgba(255,240,210,0.8)]">
              Mahjong <span className="text-[#9A2A22]">13</span> Tiles
            </h1>
            <p className="font-serif-ui text-base md:text-lg short:text-sm text-[#5C5248] font-semibold italic leading-snug">{t("tagline")}</p>
          </div>
          {player && <div><PlayerChip /></div>}
          <div className="flex gap-5 sm:gap-8 short:gap-4 pt-1" data-testid="menu-icon-row">
            <IconButton testId="settings-button" icon={Settings} label={t("settings")} onClick={() => setDlg("settings")} />
            <IconButton testId="instructions-button" icon={BookOpen} label={t("instructions")} onClick={() => setDlg("help")} />
            <IconButton testId="leaderboard-button" icon={Trophy} label={t("leaderboard")} onClick={() => setDlg("board")} />
          </div>
        </div>
        <div className="w-full max-w-sm justify-self-center md:justify-self-end flex flex-col justify-center gap-3 short:gap-2 min-h-0">
          {loading ? (
            <p className="font-serif-ui text-lg text-[#5A2E12]">{t("loading")}</p>
          ) : player ? (
            <div className="flex flex-col gap-2.5 short:gap-[7px]" data-testid="menu-buttons">
              <MenuButton testId="play-game-button" icon={Play} label={t("play")} onClick={() => setDlg("play")} delay={60} />
              <MenuButton testId="resume-game-button" icon={RotateCcw} label={t("resume")} onClick={resume} variant="teak" disabled={!player.last_room} delay={120} />
              <MenuButton testId="join-room-button" icon={DoorOpen} label={t("join")} onClick={() => setDlg("join")} variant="teak" delay={180} />
              <MenuButton testId="statistics-button" icon={BarChart3} label={t("statistics")} onClick={() => setDlg("stats")} variant="jade" delay={240} />
            </div>
          ) : (
            <LoginPanel />
          )}
          <div className="flex justify-end"><InstallButton /></div>
        </div>
      </div>
      <PlaySetupDialog open={dlg === "play"} onClose={() => setDlg(null)} />
      <JoinDialog open={dlg === "join"} onClose={() => setDlg(null)} onJoin={joinRoom} />
      <SettingsDialog open={dlg === "settings"} onClose={() => setDlg(null)} />
      <StatsDialog open={dlg === "stats"} onClose={() => setDlg(null)} />
      <InstructionsDialog open={dlg === "help"} onClose={() => setDlg(null)} />
      <LeaderboardDialog open={dlg === "board"} onClose={() => setDlg(null)} />
    </div>
  );
}
