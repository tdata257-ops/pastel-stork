import { useEffect, useRef } from "react";
import { Cloud, Heart, Sparkles, Star } from "lucide-react";

const ITEMS = [Heart, Cloud, Star, Sparkles, Heart, Cloud];

export function FloatingDecor({ dense = false }: { dense?: boolean }) {
  const items = dense ? [...ITEMS, ...ITEMS] : ITEMS;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {items.map((DecorIcon, i) => (
        <DecorIcon
          key={i}
          className={`drift absolute size-5 opacity-0 ${i % 2 ? "text-blue" : "text-pink"}`}
          strokeWidth={1}
          style={{
            left: `${(i * 37) % 100}%`,
            animationDuration: `${18 + ((i * 7) % 14)}s`,
            animationDelay: `${(i * 2.3) % 18}s`,
          }}
        />
      ))}
    </div>
  );
}

type Ball = {
  size: number;
  top: string;
  left: string;
  tone: "pink" | "blue";
  blur: number;
  dur: number;
  delay: number;
  opacity: number;
};

const BALLS: Ball[] = [
  { size: 210, top: "2%", left: "-8%", tone: "pink", blur: 30, dur: 15, delay: 0, opacity: 0.5 },
  {
    size: 150,
    top: "10%",
    left: "76%",
    tone: "blue",
    blur: 24,
    dur: 12,
    delay: 1.4,
    opacity: 0.46,
  },
  { size: 92, top: "30%", left: "10%", tone: "blue", blur: 14, dur: 10, delay: 0.6, opacity: 0.42 },
  {
    size: 128,
    top: "64%",
    left: "82%",
    tone: "pink",
    blur: 22,
    dur: 14,
    delay: 2.1,
    opacity: 0.46,
  },
  {
    size: 176,
    top: "74%",
    left: "-4%",
    tone: "blue",
    blur: 28,
    dur: 16,
    delay: 0.9,
    opacity: 0.46,
  },
  { size: 68, top: "46%", left: "88%", tone: "pink", blur: 10, dur: 9, delay: 1.1, opacity: 0.45 },
  { size: 60, top: "20%", left: "44%", tone: "pink", blur: 12, dur: 11, delay: 2.6, opacity: 0.3 },
  { size: 84, top: "86%", left: "38%", tone: "blue", blur: 16, dur: 13, delay: 0.3, opacity: 0.36 },
];

const FRONT: Ball[] = [
  {
    size: 260,
    top: "58%",
    left: "-16%",
    tone: "pink",
    blur: 46,
    dur: 18,
    delay: 0.5,
    opacity: 0.3,
  },
  { size: 220, top: "0%", left: "68%", tone: "blue", blur: 42, dur: 20, delay: 1.8, opacity: 0.26 },
  {
    size: 150,
    top: "84%",
    left: "58%",
    tone: "pink",
    blur: 34,
    dur: 15,
    delay: 2.4,
    opacity: 0.24,
  },
];

export function Bokeh({ front = false }: { front?: boolean }) {
  const balls = front ? FRONT : BALLS;
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${front ? "z-20" : "z-0"}`}
    >
      {balls.map((b, i) => (
        <span
          key={i}
          className={`bokeh absolute rounded-full ${b.tone === "pink" ? "bg-pink" : "bg-blue"}`}
          style={{
            width: b.size,
            height: b.size,
            top: b.top,
            left: b.left,
            opacity: b.opacity * 0.35,
            filter: `blur(${b.blur}px)`,
            animationDuration: `${b.dur}s`,
            animationDelay: `${b.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function Divider() {
  return (
    <div className="mx-auto my-4 flex items-center justify-center gap-3 text-pink-deep">
      <span className="h-px w-12 bg-pink-soft" />
      <span className="animate-twinkle">✦</span>
      <span className="h-px w-12 bg-blue-soft" />
    </div>
  );
}

export function SectionTitle({
  kicker,
  title,
  prominent = false,
  subtitle,
  kickerLast = false,
}: {
  kicker: string;
  title: string;
  prominent?: boolean;
  subtitle?: string;
  kickerLast?: boolean;
}) {
  const kickerNode = (
    <p
      className={
        prominent
          ? "font-display text-2xl font-light text-blue-deep sm:text-3xl"
          : "text-muted-foreground text-xs font-semibold uppercase tracking-[0.26em]"
      }
    >
      {kicker}
    </p>
  );
  const titleNode = (
    <h2 className="font-display text-3xl font-light text-foreground sm:text-4xl">{title}</h2>
  );
  return (
    <div className="text-center">
      {kickerLast ? (
        <>
          {titleNode}
          <div className="mt-2">{kickerNode}</div>
        </>
      ) : (
        <>
          {kickerNode}
          <div className="mt-2">{titleNode}</div>
        </>
      )}
      {subtitle && <p className="mt-1 text-lg font-light text-muted-foreground">{subtitle}</p>}
      <Divider />
    </div>
  );
}
