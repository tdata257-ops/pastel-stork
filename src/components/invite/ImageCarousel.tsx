import { useEffect, useRef, useState } from "react";

type CarouselImage = { src: string; alt: string };

export function ImageCarousel({
  images,
  label,
  className = "",
}: {
  images: CarouselImage[];
  label: string;
  className?: string;
}) {
  const [active, setActive] = useState(0);

  const frame = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  // Rota solo cuando está en pantalla, así la primera foto es la primera que ve el invitado.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting)),
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || images.length < 2) return;
    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % images.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [visible, images.length]);

  const current = images[active] ?? images[0];
  if (!current) return null;

  return (
    <figure
      ref={frame}
      className={`rounded-sm border border-border/60 bg-white p-3 pb-2 shadow-envelope ${className}`}
      aria-label={label}
      aria-roledescription="carrusel"
    >
      <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden bg-background">
        <img
          key={current.src}
          src={current.src}
          alt={current.alt}
          className="animate-rise h-full w-full object-contain"
          loading="lazy"
        />
      </div>
      {/* Margen inferior ancho con texto a mano: efecto polaroid. */}
      <figcaption className="py-4 text-center font-script text-3xl text-foreground">
        Ven de blanco 🤍
      </figcaption>
    </figure>
  );
}
