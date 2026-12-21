import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import musicFond from "@/assets/music-fond.mpeg";

export type MusicHandle = { start: () => void };

export const MusicPlayer = forwardRef<MusicHandle, { visible: boolean }>(function MusicPlayer({ visible }, ref) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const play = () => {
    const el = audio.current;
    if (!el) return;
    el.volume = 0.35;
    void el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };

  useImperativeHandle(ref, () => ({ start: play }));

  // La música intenta sonar apenas se abre el link. Si el navegador bloquea el
  // autoplay con sonido, arranca con el primer toque o tecla del invitado.
  useEffect(() => {
    const events = ["pointerdown", "touchend", "keydown"] as const;
    const stop = () => events.forEach((name) => window.removeEventListener(name, start));
    const start = () => {
      const el = audio.current;
      if (!el) return;
      el.volume = 0.35;
      void el.play().then(stop).catch(() => {});
    };
    events.forEach((name) => window.addEventListener(name, start));
    start();
    return stop;
  }, []);

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
      setPlaying(false);
      return;
    }
    play();
  };

  return (
    <>
      <audio
        ref={audio}
        src={musicFond}
        loop
        preload="auto"
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {visible && (
        <button
          onClick={toggle}
          aria-label={playing ? "Pausar música" : "Reproducir música"}
          className="fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-pink-soft bg-card/90 shadow-soft backdrop-blur transition hover:scale-105"
        >
          {playing ? (
            <span className="flex h-5 items-end gap-[3px]">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`eq-bar w-[3px] rounded-full ${i % 2 ? "bg-blue-deep" : "bg-pink-deep"}`}
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </span>
          ) : (
            <span className="text-lg text-blue-deep">♪</span>
          )}
        </button>
      )}
    </>
  );
});
