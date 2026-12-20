import { useEffect, useState } from "react";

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

  useEffect(() => {
    if (images.length < 2) return;
    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % images.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [images.length]);

  const current = images[active] ?? images[0];
  if (!current) return null;

  return (
    <figure
      className={`gallery-frame border border-border/70 bg-card p-3 ${className}`}
      aria-label={label}
      aria-roledescription="carrusel"
    >
      <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-t-[10rem] bg-background">
        <img
          key={current.src}
          src={current.src}
          alt={current.alt}
          className="animate-rise h-full w-full object-contain"
          loading="lazy"
        />
      </div>
    </figure>
  );
}
