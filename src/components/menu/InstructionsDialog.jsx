import { useSettings } from "@/lib/settings";
import { RULES, FAN_VALUES } from "@/lib/i18n";
import { tileName, tilePinyin } from "@/lib/tiles";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ParchmentDialog } from "@/components/menu/ParchmentDialog";
import { Tile } from "@/components/game/Tile";

const GROUPS = [
  { key: "Character / Wan 萬", types: [0, 1, 2, 3, 4, 5, 6, 7, 8], copies: 4 },
  { key: "Dot / Tong 筒", types: [9, 10, 11, 12, 13, 14, 15, 16, 17], copies: 4 },
  { key: "Bamboo / Tiao 條", types: [18, 19, 20, 21, 22, 23, 24, 25, 26], copies: 4 },
  { key: "Wind / Feng 風", types: [27, 28, 29, 30], copies: 4 },
  { key: "Dragon / Jian 箭", types: [31, 32, 33], copies: 4 },
  { key: "Flowers & Seasons / Hua 花", types: [34, 35, 36, 37, 38, 39, 40, 41], copies: 1 },
];

export const InstructionsDialog = ({ open, onClose }) => {
  const { t, settings, fan } = useSettings();
  return (
    <ParchmentDialog open={open} onClose={onClose} title={t("instructions")} testId="instructions-dialog" wide>
      <Tabs defaultValue="rules">
        <TabsList className="bg-[#E9DCC0] w-full grid grid-cols-2">
          <TabsTrigger data-testid="instructions-tab-rules" value="rules">{t("rules")}</TabsTrigger>
          <TabsTrigger data-testid="instructions-tab-catalog" value="catalog">{t("catalog")} (144)</TabsTrigger>
        </TabsList>
        <TabsContent value="rules" className="mt-3 space-y-4">
          <ol className="space-y-2 list-decimal pl-5 text-sm sm:text-base text-[#1E1917]">
            {RULES[settings.lang].map((r, i) => <li key={i}>{r}</li>)}
          </ol>
          <div className="grid sm:grid-cols-2 gap-1.5">
            {Object.entries(FAN_VALUES).map(([k, v]) => (
              <div key={k} className="flex justify-between rounded-lg bg-[#FFFDF7] border border-[#E3D5BE] px-3 py-1 text-sm">
                <span>{fan(k)}</span><span className="font-display font-bold text-[#9A2A22]">{v}</span>
              </div>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="catalog" className="mt-3 space-y-5" data-testid="tile-catalog">
          {GROUPS.map((g) => (
            <section key={g.key}>
              <h3 className="font-serif-ui text-lg font-bold text-[#5A2E12] border-b border-[#C5A059]/60 mb-3">
                {g.key} <span className="text-sm text-[#8D4E24]">× {g.copies} = {g.types.length * g.copies}</span>
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-3">
                {g.types.map((ty) => (
                  <div key={ty} data-testid={`catalog-tile-${ty}`} className="flex flex-col items-center text-center gap-1.5">
                    <Tile type={ty} size="xl" />
                    <span className="text-xs font-semibold text-[#1E1917] leading-tight mt-1">{tileName(ty, settings.lang)}</span>
                    <span className="text-[11px] italic text-[#8D4E24] leading-tight">{tilePinyin(ty)}</span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </TabsContent>
      </Tabs>
    </ParchmentDialog>
  );
};
