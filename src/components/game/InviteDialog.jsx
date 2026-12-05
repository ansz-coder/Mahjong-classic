import { Copy, Share2, MessageCircle, User, Bot } from "lucide-react";
import { toast } from "sonner";
import { useSettings } from "@/lib/settings";
import { ParchmentDialog } from "@/components/menu/ParchmentDialog";

export const InviteDialog = ({ open, onClose, state }) => {
  const { t } = useSettings();
  const link = `${window.location.origin}/?room=${state.code}`;
  const text = `Ayo main Mahjong 13 Tiles bareng! Kode meja: ${state.code} — ${link}`;
  const copy = async (v) => {
    try { await navigator.clipboard.writeText(v); } catch {
      const el = document.createElement("textarea"); el.value = v; document.body.appendChild(el); el.select(); document.execCommand("copy"); el.remove();
    }
    toast.success(t("copied"));
  };
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: "Mahjong 13 Tiles", text, url: link }); } catch {} }
    else copy(link);
  };
  return (
    <ParchmentDialog open={open} onClose={onClose} title={t("invite")} testId="invite-dialog">
      <div className="space-y-3">
        <p className="text-sm text-[#5C5248]">{t("inviteHelp")}</p>
        <div className="text-center rounded-xl bg-[#0D4D36] py-3">
          <p className="text-[10px] uppercase tracking-widest text-[#C5A059]">{t("roomCode")}</p>
          <p data-testid="invite-room-code" className="font-display font-black text-3xl tracking-[0.35em] text-[#F3E5AB]">{state.code}</p>
        </div>
        <p data-testid="invite-link" className="text-xs break-all rounded-lg bg-[#FFFDF7] border border-[#E3D5BE] p-2">{link}</p>
        <div className="grid grid-cols-2 gap-2">
          <button data-testid="copy-link-button" onClick={() => copy(link)} className="lacquer-btn teak rounded-xl py-2 text-sm font-bold flex items-center justify-center gap-2"><Copy size={15} />{t("copyLink")}</button>
          <button data-testid="copy-code-button" onClick={() => copy(state.code)} className="lacquer-btn teak rounded-xl py-2 text-sm font-bold flex items-center justify-center gap-2"><Copy size={15} />{t("copyCode")}</button>
          <a data-testid="share-whatsapp-button" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer"
            className="lacquer-btn jade rounded-xl py-2 text-sm font-bold flex items-center justify-center gap-2"><MessageCircle size={15} />WhatsApp</a>
          <button data-testid="native-share-button" onClick={share} className="lacquer-btn rounded-xl py-2 text-sm font-bold flex items-center justify-center gap-2"><Share2 size={15} />Share</button>
        </div>
        <div className="grid grid-cols-2 gap-1.5" data-testid="invite-seats">
          {state.seats.map((s) => (
            <div key={s.seat} className="flex items-center gap-2 rounded-lg bg-[#FFFDF7] border border-[#E3D5BE] px-2 py-1 text-xs">
              {s.kind === "bot" ? <Bot size={14} className="text-[#8D4E24]" /> : <User size={14} className="text-[#167A45]" />}
              <span className="truncate">{s.name}</span>
            </div>
          ))}
        </div>
      </div>
    </ParchmentDialog>
  );
};
