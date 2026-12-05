import { Tile } from "@/components/game/Tile";
import { WIND_CHARS, tileType } from "@/lib/tiles";
import { useSettings } from "@/lib/settings";

export const Melds = ({ melds, size = "sm", testId }) => (
  <div className="flex flex-wrap gap-1.5" data-testid={testId}>
    {melds.map((m, i) => (
      <div key={i} className="flex gap-[1px]">
        {m.tiles.map((id, j) => (
          <Tile key={id} type={tileType(id)} size={size} back={m.type === "ckong" && (j === 0 || j === 3)} />
        ))}
      </div>
    ))}
  </div>
);

export const Flowers = ({ flowers, testId }) =>
  flowers.length ? (
    <div className="flex gap-[2px]" data-testid={testId}>
      {flowers.map((id) => <Tile key={id} type={tileType(id)} size="xs" />)}
    </div>
  ) : null;

export const SeatBadge = ({ seat, isTurn, testId }) => {
  const { t } = useSettings();
  return (
    <div data-testid={testId} className="felt-panel rounded-lg flex items-center gap-1.5 pl-1 pr-2 py-0.5">
      <span className={`relative w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center font-cjk font-black text-[10px] sm:text-xs border
        ${isTurn ? "bg-[#D4AF37] text-[#3B1A0A] border-[#F3E5AB] turn-pulse" : "bg-[#073223] text-[#F3E5AB] border-[#C5A059]"}`}>
        {WIND_CHARS[seat.wind]}
        {seat.dealer && (
          <span data-testid={`${testId}-banker`} title={t("banker")}
            className="absolute -top-1 -right-1.5 w-3.5 h-3.5 rounded-full bg-[#A81D1D] text-[8px] text-white border border-[#FFB8B8] flex items-center justify-center">庄</span>
        )}
      </span>
      <div className="leading-none min-w-0">
        <p className="text-[10px] sm:text-[11px] font-semibold text-[#F5EBD7] flex items-center gap-1">
          {seat.kind === "human" && (
            <span data-testid={`${testId}-online`} title={seat.online ? "Online" : t("offline")}
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${seat.online ? "bg-[#4ADE80] shadow-[0_0_6px_#4ADE80]" : "bg-[#8E8E8E]"}`} />
          )}
          <span className="truncate max-w-[64px] sm:max-w-[96px]">{seat.name}</span>
        </p>
        <p className="text-[9px] sm:text-[10px] text-[#F3E5AB] font-display flex items-center gap-1 mt-0.5">
          <span className="icon-coin w-2 h-2 rounded-full inline-block" />{seat.coins.toLocaleString()}
        </p>
      </div>
    </div>
  );
};

export const OpponentSeat = ({ seat, isTurn, position }) => {
  const vertical = position !== "top";
  const testId = `seat-${position}`;
  return (
    <div className={`flex ${vertical ? "flex-col items-center" : "flex-row items-center"} gap-1.5`} data-testid={testId}>
      <SeatBadge seat={seat} isTurn={isTurn} testId={`${testId}-badge`} />
      <div className={`flex flex-col ${vertical ? "items-center" : "items-start"} gap-1`}>
        <div className={`flex flex-wrap gap-[1px] ${vertical ? "max-w-[100px] justify-center" : ""}`} data-testid={`${testId}-hand`}>
          {seat.hand
            ? seat.hand.map((id) => <Tile key={id} type={tileType(id)} size="xs" />)
            : Array.from({ length: seat.hand_count }).map((_, i) => <Tile key={i} back size="xs" />)}
        </div>
        <Melds melds={seat.melds} testId={`${testId}-melds`} />
        <Flowers flowers={seat.flowers} testId={`${testId}-flowers`} />
      </div>
    </div>
  );
};

export const River = ({ tiles, lastId, testId, cols, max, className = "" }) => (
  <div className={`grid gap-[2px] content-start ${className}`} style={{ gridTemplateColumns: `repeat(${cols}, max-content)` }} data-testid={testId}>
    {tiles.slice(-max).map((id) => (
      <Tile key={id} type={tileType(id)} size="rv" highlight={id === lastId} fresh={id === lastId} />
    ))}
  </div>
);
