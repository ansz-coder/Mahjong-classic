import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export const ParchmentDialog = ({ open, onClose, title, children, testId, wide }) => (
  <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
    <DialogContent data-testid={testId}
      className={`parchment-dialog rounded-2xl ${wide ? "max-w-3xl" : "max-w-md"} w-[94vw] max-h-[92dvh] overflow-y-auto scroll-thin p-4 sm:p-6`}>
      <DialogHeader>
        <DialogTitle className="font-display text-xl sm:text-2xl font-bold text-[#5A2E12] tracking-wide">{title}</DialogTitle>
        <DialogDescription className="sr-only">{title}</DialogDescription>
      </DialogHeader>
      {children}
    </DialogContent>
  </Dialog>
);

export const ChoicePills = ({ options, value, onChange, testPrefix }) => (
  <div className="flex flex-wrap gap-2">
    {options.map((o) => (
      <button key={o.value} data-testid={`${testPrefix}-${o.value}`} onClick={() => onChange(o.value)}
        className={`rounded-full px-4 py-1.5 text-sm font-semibold border-2 transition-colors duration-150 ${value === o.value
          ? "bg-[#9A2A22] text-[#F3E5AB] border-[#C5A059]" : "bg-[#FFFDF7] text-[#5A2E12] border-[#E3D5BE] hover:border-[#C5A059]"}`}>
        {o.label}
      </button>
    ))}
  </div>
);
