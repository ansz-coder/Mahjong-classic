import { useSettings } from "@/lib/settings";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ParchmentDialog, ChoicePills } from "@/components/menu/ParchmentDialog";
import { Tile } from "@/components/game/Tile";

const Row = ({ label, children, value }) => (
  <div className="space-y-2">
    <div className="flex justify-between items-baseline">
      <span className="font-serif-ui text-lg font-bold text-[#5A2E12]">{label}</span>
      {value != null && <span className="font-display text-sm text-[#8D4E24]">{value}</span>}
    </div>
    {children}
  </div>
);

export const SettingsDialog = ({ open, onClose, onIntervalCommit }) => {
  const { t, settings, update } = useSettings();
  return (
    <ParchmentDialog open={open} onClose={onClose} title={t("settings")} testId="settings-dialog">
      <div className="space-y-5">
        <Row label={t("volume")} value={`${settings.volume}%`}>
          <Slider data-testid="volume-slider" value={[settings.volume]} min={0} max={100} step={5} onValueChange={([v]) => update({ volume: v })} />
        </Row>
        <Row label={t("interval")} value={`${(settings.interval / 1000).toFixed(1)}s`}>
          <Slider data-testid="interval-slider" value={[settings.interval]} min={300} max={3000} step={100}
            onValueChange={([v]) => update({ interval: v })} onValueCommit={([v]) => onIntervalCommit?.(v)} />
        </Row>
        <div className="flex items-center justify-between">
          <span className="font-serif-ui text-lg font-bold text-[#5A2E12]">{t("suggest")}</span>
          <Switch data-testid="suggest-switch" checked={settings.suggest} onCheckedChange={(v) => update({ suggest: v })} />
        </div>
        <div className="flex items-center justify-between">
          <span className="font-serif-ui text-lg font-bold text-[#5A2E12]">{t("voice")}</span>
          <Switch data-testid="voice-switch" checked={settings.voice} onCheckedChange={(v) => update({ voice: v })} />
        </div>
        <Row label={t("language")}>
          <ChoicePills testPrefix="lang" value={settings.lang} onChange={(v) => update({ lang: v })}
            options={[{ value: "id", label: "Indonesia" }, { value: "en", label: "English" }, { value: "zh", label: "简体中文" }]} />
        </Row>
        <Row label={t("tileStyle")}>
          <div className="flex items-center gap-4">
            <ChoicePills testPrefix="tile-style" value={settings.numMode} onChange={(v) => update({ numMode: v })}
              options={[{ value: "chinese", label: t("chinese") }, { value: "arabic", label: t("arabic") }]} />
            <div className="flex gap-1"><Tile type={4} size="md" /><Tile type={13} size="md" /></div>
          </div>
        </Row>
      </div>
    </ParchmentDialog>
  );
};
