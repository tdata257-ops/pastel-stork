import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

// Ayuda visible para quien no sabe que la invitación continúa hacia abajo.
// Se toca para avanzar y desaparece al llegar al final.
export function ScrollHint() {
  const [atEnd, setAtEnd] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const update = () => {
      setStarted(window.scrollY > window.innerHeight * 0.6);
      setAtEnd(window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 220);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (atEnd || !started) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center">
      <button
        type="button"
        onClick={() => window.scrollBy({ top: window.innerHeight * 0.75, behavior: "smooth" })}
        className="pointer-events-auto animate-page-in flex flex-col items-center rounded-full border border-pink-soft bg-card/95 px-5 pb-1 pt-2 text-pink-deep shadow-soft backdrop-blur"
      >
        <span className="text-sm font-medium uppercase tracking-[0.14em]">Desliza abajo</span>
        <ChevronDown className="animate-bounce-soft size-7" strokeWidth={2.4} />
      </button>
    </div>
  );
}
