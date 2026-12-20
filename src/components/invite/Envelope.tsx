import { useRef, useState } from "react";
import type { PointerEvent } from "react";
import { Baby, Heart } from "lucide-react";
import { EVENT } from "@/config/event";
import { playOpeningSound } from "@/components/invite/openingSound";
import { Button } from "@/components/ui/button";
import { Bokeh } from "@/components/invite/Decor";

export function Envelope({ onOpen, guestName }: { onOpen: () => void; guestName: string }) {
  const [open, setOpen] = useState(false);
  // Guarda síncrona: un solo toque abre el sobre una sola vez, aunque toquen varias veces.
  const openedRef = useRef(false);

  const handle = () => {
    if (openedRef.current) return;
    openedRef.current = true;
    playOpeningSound();
    setOpen(true);
    onOpen();
  };

  // pointerdown responde al primer contacto en móvil, sin esperar el click sintético.
  const onDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.isPrimary && event.button === 0) handle();
  };

  const fading = `transition-opacity duration-700 ${open ? "opacity-0" : "opacity-100"}`;

  return (
    <div
      onClick={handle}
      onPointerDown={onDown}
      className="invitation-entry relative z-10 flex min-h-[100svh] cursor-pointer touch-manipulation select-none flex-col items-center justify-center px-6 py-10 text-center"
    >
      <div className="entry-rule" aria-hidden="true" />
      <Bokeh />
      <div className={`${fading} relative z-10`}>
        <div className="animate-rise flex flex-col items-center">
          <span className="mx-auto flex size-12 items-center justify-center text-blue-deep">
            <Baby className="size-8" strokeWidth={1.5} />
          </span>
          {/* El "Para" y el nombre del invitado van arriba del sobre, centrados */}
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.32em] text-blue-deep sm:text-sm">{EVENT.guestLabel}</p>
          <p className="mt-2 max-w-[18rem] break-words px-1 font-display text-4xl font-light leading-tight text-foreground sm:max-w-xl sm:text-5xl">
            {guestName || EVENT.guestDefault}
          </p>
        </div>
      </div>

      <div className="relative z-10 mt-6 flex w-full items-center justify-center">
        <span aria-hidden className="env-halo pointer-events-none absolute inset-[-20%] rounded-full" />
        <Button
          variant="ghost"
          type="button"
          onClick={handle}
          aria-label={guestName ? `Abrir la invitación para ${guestName}` : "Abrir la invitación"}
          className={`envelope group relative z-10 h-56 w-full max-w-[22rem] cursor-pointer touch-manipulation rounded-xl p-0 hover:bg-transparent active:scale-[0.98] sm:h-64 sm:max-w-[25rem] ${open ? "env-open" : ""}`}
        >
          <div className="env-letter absolute inset-x-5 top-3 z-[1] flex h-[86%] flex-col items-center justify-center rounded-md border border-pink-soft bg-white p-4 shadow-soft">
            <Baby className="size-7 text-blue-deep" strokeWidth={1.4} />
            <p className="text-reveal-gradient mt-1 font-script text-4xl not-italic leading-[1.15] sm:text-5xl">{EVENT.envelopeTitle}</p>
            <p className="mt-1 font-display text-2xl font-semibold tracking-[0.08em] text-blue-deep sm:text-3xl">{EVENT.envelopeSubtitle}</p>
          </div>

          <div className="env-front absolute inset-0 z-[2] overflow-hidden rounded-xl shadow-envelope" />
          <div className="env-flap env-flap-left absolute left-0 top-0 z-[3] h-[58%] w-1/2 rounded-tl-xl" />
          <div className="env-flap env-flap-right absolute right-0 top-0 z-[3] h-[58%] w-1/2 rounded-tr-xl" />

          <div className="env-seal animate-pulse-soft absolute left-1/2 top-[58%] z-[5] flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-blue-deep/25 bg-white text-foreground shadow-soft transition duration-500 group-hover:scale-110">
            <Heart className="size-8 text-pink-deep" strokeWidth={1.2} />
          </div>
        </Button>
      </div>

      <div className={`${fading} relative z-10`}>
        <p className="mt-8 text-base font-medium uppercase tracking-[0.18em] text-foreground sm:text-lg">
          {EVENT.openHint}
        </p>
        <div className="mx-auto mt-4 flex items-center justify-center gap-2">
          <span className="h-px w-12 bg-pink" />
          <Heart className="size-3 text-blue-deep" />
          <span className="h-px w-12 bg-blue" />
        </div>
      </div>
    </div>
  );
}
