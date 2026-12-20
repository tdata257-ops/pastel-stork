import { EVENT } from "@/config/event";

export function ParentsNames({ text = EVENT.parents }: { text?: string }) {
  const parts = text.split(EVENT.parents);
  return <>{parts.map((part, index) => <span key={index}>{index > 0 && <strong className="font-semibold text-reveal-gradient">{EVENT.parents}</strong>}{part}</span>)}</>;
}