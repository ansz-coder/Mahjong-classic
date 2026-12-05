import { Tile } from "@/components/game/Tile";
import { Melds, Flowers, SeatBadge } from "@/components/game/Seat";
import { tileType } from "@/lib/tiles";
import { useSettings } from "@/lib/settings";

export const MyHand = ({ state, selected, onTile, onSwipe }) => {
  const { t, settings } = useSettings();
  const me = state.me;
  const seat = state.seats[me.seat];
  const drawn = me.drawn != null && me.hand.includes(me.drawn) ? me.drawn : null;
  const rest = me.hand.filter((x) => x !== drawn).sort((a, b) => a - b);
  const suggest = settings.suggest ? me.suggest : null;
  const isTurn = state.turn === me.seat && state.phase === "play";

  return (
    <div className="flex flex-col gap-1" data-testid="my-area">
      <div className="flex items-center gap-2 flex-wrap">
        <SeatBadge seat={seat} isTurn={isTurn} testId="seat-me-badge" />
        <Flowers flowers={seat.flowers} testId="my-flowers" />
        {me.ting && (
          <div data-testid="ting-indicator" className="flex items-center gap-1 rounded-full bg-[#1E6F5C] border border-[#A3F7BF] px-2 py-0.5 shadow-[0_0_12px_rgba(163,247,191,0.5)]">
            <span className="font-display font-black text-[11px] text-white">{t("ting")}</span>
            {me.waits.slice(0, 8).map((w) => <Tile key={w} type={w} size="xs" />)}
          </div>
        )}
        {me.my_turn && (
          <span data-testid="your-turn-hint" className="text-[11px] sm:text-xs text-[#F3E5AB] felt-panel rounded-full px-2 py-0.5">
            {t("yourTurn")}{state.deadline_in != null ? ` · ${state.deadline_in}${t("seconds")}` : ""}
          </span>
        )}
      </div>
      <div className="flex items-end gap-3">
        <Melds melds={seat.melds} size="mm" testId="my-melds" />
        <div className="flex items-end gap-[2px]" data-testid="my-hand">
          {rest.map((id) => (
            <Tile key={id} type={tileType(id)} size="lg" testId={`hand-tile-${id}`} onClick={me.my_turn ? () => onTile(id) : undefined} onSwipeUp={me.my_turn ? () => onSwipe(id) : undefined}
              selected={selected === id} suggested={me.my_turn && suggest === id} />
          ))}
          {drawn != null && (
            <div className="ml-2 sm:ml-3">
              <Tile type={tileType(drawn)} size="lg" testId={`hand-tile-${drawn}`} fresh onClick={me.my_turn ? () => onTile(drawn) : undefined} onSwipeUp={me.my_turn ? () => onSwipe(drawn) : undefined}
                selected={selected === drawn} suggested={me.my_turn && suggest === drawn} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
