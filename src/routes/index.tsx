import { createFileRoute, notFound } from "@tanstack/react-router";
import { useRef, useState, type ComponentType } from "react";
import {
  Baby,
  CalendarDays,
  Check,
  ChevronsDown,
  Clapperboard,
  Clock3,
  Cloud,
  Copy,
  Gift,
  Heart,
  MapPin,
  MessageCircle,
  Navigation,
  PartyPopper,
  Sparkles,
  Star,
  UsersRound,
  Utensils,
} from "lucide-react";
import { EVENT } from "@/config/event";
import { Envelope } from "@/components/invite/Envelope";
import { MusicPlayer, type MusicHandle } from "@/components/invite/MusicPlayer";
import { Countdown } from "@/components/invite/Countdown";
import { Rsvp } from "@/components/invite/Rsvp";
import { ImageCarousel } from "@/components/invite/ImageCarousel";
import { ScrollHint } from "@/components/invite/ScrollHint";
import { calendarLinks } from "@/lib/calendar";
import { ParentsNames } from "@/components/invite/ParentsNames";
import { Wishes } from "@/components/invite/Wishes";
import { wishesQuery } from "@/lib/wishes-query";
import { guestNameFromSearch, normalizeSearchParam } from "@/lib/guest";
import { verifyGuestLink } from "@/lib/guest.functions";
import { AdminPanel } from "@/components/invite/AdminPanel";
import { FloatingDecor, Reveal, SectionTitle } from "@/components/invite/Decor";
import { Button } from "@/components/ui/button";
import yapeLogo from "@/assets/yape-seeklogo.png";
import fotoIntro from "@/assets/foto-intro.jpg";
import dressCodeWhite from "@/assets/dress-code-white.jpg";
import dressCode2 from "@/assets/dress-code-2.jpeg";
import dressCode3 from "@/assets/dress-code-3.jpeg";
import dressCode4 from "@/assets/dress-code-4.jpeg";
import dressCode5 from "@/assets/dress-code-5.jpeg";
import dressCode6 from "@/assets/dress-code-6.jpeg";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>) => {
    const invitado = guestNameFromSearch(search);
    const firma = normalizeSearchParam(search["firma"]);
    const admin = normalizeSearchParam(search["admin"]);
    return {
      ...(invitado ? { invitado } : {}),
      ...(firma ? { firma } : {}),
      ...(admin ? { admin } : {}),
    };
  },
  // Cada link personalizado viene firmado: si alguien cambia el nombre o la firma, no existe (404).
  beforeLoad: async ({ search }) => {
    if (!search.invitado) return;
    const valid = await verifyGuestLink({
      data: { name: search.invitado, signature: search.firma },
    });
    if (!valid) throw notFound();
  },
  loader: async ({ context }) => {
    // Si la base de datos no responde, la invitación igual debe cargar (sin deseos).
    await context.queryClient.ensureQueryData(wishesQuery()).catch((error) => {
      console.error("No se pudieron cargar los deseos:", error);
    });
  },
  head: () => ({
    meta: [
      { title: `¡Nuestro gran tesoro está en camino! · ${EVENT.parents}` },
      {
        name: "description",
        content: `Revelación de género y baby shower de ${EVENT.parents}. Confirma tu asistencia.`,
      },
      { property: "og:title", content: "¡Nuestro gran tesoro está en camino!" },
      {
        property: "og:description",
        content: `Revelación de género y baby shower de ${EVENT.parents}.`,
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const OUTFITS = [fotoIntro, dressCodeWhite, dressCode2, dressCode3, dressCode4, dressCode5, dressCode6];
const MARQUEE = [
  "¿Niño o niña?",
  "9 de enero de 2027",
  "Bienvenidos",
  "Revelación de género",
  EVENT.parents,
];
const SCHEDULE_ICONS = [UsersRound, Heart, Clapperboard, Sparkles, Gift, Utensils];

// Pinta "él" en azul y "ella" en rosa dentro del texto del cronograma.
function renderGenderWords(text: string) {
  return text.split(/(ella|él)/).map((part, index) => {
    if (part === "él")
      return (
        <span key={index} className="text-blue-deep">
          él
        </span>
      );
    if (part === "ella")
      return (
        <span key={index} className="text-pink-deep">
          ella
        </span>
      );
    return part;
  });
}

type Icon = ComponentType<{ className?: string; strokeWidth?: number }>;

function IconBadge({
  icon: IconComponent,
  tone = "pink",
  className = "",
}: {
  icon: Icon;
  tone?: "pink" | "blue";
  className?: string;
}) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full border ${tone === "pink" ? "border-pink-soft bg-pink-soft text-pink-deep" : "border-blue-soft bg-blue-soft text-blue-deep"} ${className}`}
    >
      <IconComponent className="size-5" strokeWidth={1.5} />
    </span>
  );
}

function Marquee() {
  const row = [...MARQUEE, ...MARQUEE];
  return (
    <div className="relative z-20 -my-5 -rotate-1 overflow-hidden border-y border-border/50 bg-reveal-gradient py-3 shadow-soft">
      <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap pr-8">
        {[...row, ...row].map((text, index) => (
          <span
            key={index}
            className="flex items-center gap-8 text-xs font-medium uppercase tracking-[0.3em] text-primary-foreground sm:text-sm"
          >
            {text === EVENT.parents ? <ParentsNames /> : text}{" "}
            <Sparkles className="size-4" strokeWidth={1.4} />
          </span>
        ))}
      </div>
    </div>
  );
}

function Index() {
  const { invitado, admin } = Route.useSearch();
  const guestName = invitado ?? "";
  const [opened, setOpened] = useState(false);
  const [envelopeGone, setEnvelopeGone] = useState(false);
  const [curtain, setCurtain] = useState(false);
  const [curtainOut, setCurtainOut] = useState(false);
  const [showPhoto, setShowPhoto] = useState(false);
  const [prediction, setPrediction] = useState<"nino" | "nina" | null>(null);
  const [copied, setCopied] = useState(false);
  const music = useRef<MusicHandle>(null);
  const mapsQuery = encodeURIComponent(EVENT.address);
  const waText = encodeURIComponent(
    `¡Hola ${EVENT.parents}! Recibí la invitación a la revelación de género 🤍`,
  );

  const open = () => {
    // Tiempo para leer la carta antes de pasar a la pantalla de la frase.
    window.setTimeout(() => {
      setOpened(true);
      setCurtain(true);
      window.scrollTo({ top: 0 });
    }, 4200);

    // El sobre se desvanece apenas la frase ya cubre la pantalla.
    window.setTimeout(() => setEnvelopeGone(true), 5000);
    // Tiempo amplio para leer la frase, luego aparece suavemente la foto.
    window.setTimeout(() => setShowPhoto(true), 10500);
    // Después de ver la foto, la hoja se arruga y revela el home.
    window.setTimeout(() => setCurtainOut(true), 16000);
    // Desmonta la pantalla de la frase y la foto.
    window.setTimeout(() => setCurtain(false), 17200);
    try {
      music.current?.start();
    } catch {
      // El invitado puede iniciar la música con su botón si el navegador la bloquea.
    }
  };

  // Enlace de administrador: solo el panel, sin sobre, música ni invitación.
  if (admin) return <AdminPanel token={admin} />;

  return (
    <main className="bg-balanced relative min-h-screen overflow-x-hidden">
      <MusicPlayer ref={music} visible={opened} />
      {opened && (
        <div className="animate-page-in">
          <FloatingDecor />

          <section className="bg-balanced relative z-10 flex min-h-[68svh] flex-col items-center justify-center overflow-hidden px-6 pb-10 pt-14 text-center sm:min-h-[76svh] sm:pb-12 sm:pt-16">
            <Cloud
              className="animate-sway absolute left-[3%] top-[3%] size-10 text-pink-deep/35 sm:size-14"
              strokeWidth={1}
            />
            <Star
              className="animate-twinkle absolute right-[3%] top-[5%] size-8 text-blue-deep/35 sm:size-12"
              strokeWidth={1}
            />
            <Heart
              className="animate-twinkle absolute bottom-[4%] left-[5%] size-8 text-pink-deep/35"
              strokeWidth={1}
            />
            <Sparkles
              className="animate-twinkle absolute bottom-[6%] right-[5%] size-9 text-blue-deep/35"
              strokeWidth={1}
            />

            <p
              className="animate-rise relative -top-4 inline-flex items-center gap-2 rounded-full border border-pink-soft bg-card px-5 py-1 font-bold text-xs uppercase tracking-[0.3em] text-pink-deep shadow-soft sm:-top-2 sm:text-sm"
              style={{ animationDelay: ".1s" }}
            >
              <Baby className="size-6" strokeWidth={2} /> Revelación de género
            </p>
            <div
              className="animate-rise mt-4 max-w-xl text-center"
              style={{ animationDelay: ".16s" }}
            >
              <p className="break-words font-display text-3xl font-light text-foreground sm:text-4xl">
                {guestName || EVENT.guestDefault}
              </p>
            </div>
            <p
              className="animate-rise mt-2 max-w-2xl text-lg font-regular leading-relaxed text-muted-foreground sm:text-base"
              style={{ animationDelay: ".42s" }}
            >
              Queremos que estés con nosotros para descubrir juntos el género del nuev@ integrante
              de nuestra familia 💗💙
            </p>
            <p
              className="text-reveal-gradient animate-rise mt-5 font-display text-2xl font-light sm:text-3xl"
              style={{ animationDelay: ".52s" }}
            >
              ¿Qué será?
            </p>
            <div
              className="animate-rise mt-6 flex items-center gap-3"
              style={{ animationDelay: ".55s" }}
            >
              <span className="rounded-full border border-blue-soft bg-blue-soft px-6 py-2 font-display text-lg font-bold tracking-wide text-blue-deep shadow-soft transition duration-300 hover:-rotate-3 hover:scale-105">
                NIÑO 💙
              </span>
              <span className="text-reveal-gradient font-script text-3xl">o</span>
              <span className="rounded-full border border-pink-soft bg-pink-soft px-6 py-2 font-display text-lg font-bold tracking-wide text-pink-deep shadow-soft transition duration-300 hover:rotate-3 hover:scale-105">
                NIÑA 💗
              </span>
            </div>

            {/* Indicación para quien no sabe que la invitación continúa hacia abajo. */}
            <button
              type="button"
              onClick={() =>
                document.getElementById("cuenta")?.scrollIntoView({ behavior: "smooth" })
              }
              className="animate-rise mt-9 flex max-w-xs flex-col items-center text-pink-deep"
              style={{ animationDelay: ".9s" }}
            >
              <span className="text-base font-semibold uppercase tracking-[0.18em]">
                Desliza hacia abajo
              </span>
              <span className="mt-1 text-sm font-light leading-snug text-muted-foreground">
                Ahí verás la fecha, el cronograma, la ubicación y cómo confirmar tu asistencia
              </span>
              <ChevronsDown className="animate-bounce-soft mt-2 size-10" strokeWidth={2} />
            </button>

            {/* <div
              className="animate-rise mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground sm:text-sm"
              style={{ animationDelay: ".6s" }}
            >
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="size-4" strokeWidth={2} />
                {EVENT.dateLabel}
              </span>
              <span className="hidden size-1 rounded-full bg-pink-deep/40 sm:block" />
              <span className="inline-flex items-center gap-2">
                <Clock3 className="size-4" strokeWidth={2} />
                {EVENT.timeLabel}
              </span>
            </div> */}
          </section>

          <Marquee />

          <section id="cuenta" className="relative z-10 scroll-mt-10 bg-background px-6 pb-12 pt-9">
            <Reveal>
              <SectionTitle kicker="Falta muy poco" title="Te esperamos" />
              <div className="mb-6 text-center font-display font-light">
                <p className="whitespace-nowrap text-[clamp(1.25rem,6.4vw,2.5rem)] leading-tight text-pink-deep">
                  {EVENT.dateLabel}
                </p>
                <p className="mt-2 text-5xl text-blue-deep sm:text-6xl">{EVENT.timeLabel}</p>
              </div>
              <Countdown />
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a
                  href={calendarLinks().google}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full max-w-xs items-center justify-center gap-3 rounded-full bg-reveal-gradient px-6 py-4 text-base font-medium text-primary-foreground shadow-soft transition hover:scale-105 sm:w-auto"
                >
                  <CalendarDays className="size-5" strokeWidth={1.8} /> Agregar recordatorio
                </a>
              </div>
            </Reveal>
          </section>

          <section className="relative z-10 border-y border-pink-soft/60 bg-pink-soft/45 px-6 py-6">
            <Reveal>
              <SectionTitle kicker="Nuestro día" title="¿Que haremos?" subtitle="(Cronograma)" />
            </Reveal>
            <div className="mx-auto mt-8 max-w-3xl">
              <ol className="relative space-y-1 before:absolute before:bottom-4 before:left-6 before:top-4 before:w-px before:bg-blue-soft">
                {EVENT.schedule.map((item, index) => {
                  const ScheduleIcon = SCHEDULE_ICONS[index] ?? PartyPopper;
                  const tone = index % 2 ? "blue" : "pink";
                  return (
                    <li key={item.title}>
                      <Reveal delay={index * 60}>
                        <article className="relative flex gap-4 rounded-2xl border border-border/60 bg-card p-4 shadow-soft transition duration-300 hover:-translate-y-1 sm:gap-5 sm:p-5">
                          <IconBadge
                            icon={ScheduleIcon}
                            tone={tone}
                            className="relative z-10 size-12 border-4 border-card"
                          />
                          <div>
                            <p
                              className={`text-[10px] font-medium uppercase tracking-[0.2em] ${tone === "pink" ? "text-pink-deep" : "text-blue-deep"}`}
                            >
                              Momento {String(index + 1).padStart(2, "0")}
                            </p>
                            <h3 className="mt-1 font-display text-xl font-light leading-tight text-foreground sm:text-2xl">
                              {item.title}
                            </h3>
                            <p className="mt-1.5 text-sm font-light leading-relaxed text-muted-foreground">
                              {renderGenderWords(item.text)}
                            </p>
                          </div>
                        </article>
                      </Reveal>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>

          <section className="relative z-10 border-b border-blue-soft/60 bg-blue-soft/40 px-6 py-12">
            <div className="mx-auto grid max-w-5xl items-center gap-8 md:grid-cols-2 md:gap-12">
              <Reveal className="text-center md:text-left">
                <SectionTitle kicker="Dress code" title="Ven de blanco a tu estilo" />
                <p className="mx-auto max-w-xl text-lg font-regular leading-relaxed text-muted-foreground md:mx-0">
                  {EVENT.dressCodeIntro}
                </p>
              </Reveal>
              <Reveal delay={120}>
                <ImageCarousel
                  label="Ideas de vestimenta blanca"
                  images={OUTFITS.map((image, index) => ({
                    src: image,
                    alt: EVENT.outfitAlts[index] ?? "Vestimenta blanca",
                  }))}
                  className="mx-auto max-w-md -rotate-1 transition duration-500 hover:rotate-0"
                />
              </Reveal>
            </div>
          </section>

          <Marquee />

          <section className="relative z-10 bg-background px-6 py-12">
            <Reveal>
              <SectionTitle kicker="Diles con mucho cariño" title={EVENT.wishesTitle} />
              <p className="mx-auto max-w-xl text-center text-lg font-light leading-relaxed text-muted-foreground">
                {EVENT.wishesText}
              </p>
              <Wishes guestName={guestName} />
            </Reveal>
          </section>

          <section className="relative z-10 border-y border-pink-soft/60 bg-pink-soft/40 px-6 py-12 text-center">
            <Reveal>
              <SectionTitle
                title="Un regalito lleno de amor"
                kicker="Tú compañía es nuestro mejor regalo, pero si no puedes asistir "
                kickerLast
              />
              <div className="mx-auto mt-8 max-w-sm rounded-3xl border border-blue-soft bg-card px-8 py-8 shadow-soft">
                <IconBadge icon={Heart} tone="pink" className="mx-auto size-14" />
                <h3 className="mt-4 font-script text-4xl text-foreground">{EVENT.tipTitle}</h3>
                <img
                  src={yapeLogo}
                  alt="Yape"
                  className="mx-auto mt-5 size-16 rounded-full object-contain shadow-soft"
                  loading="lazy"
                />
                <p className="mt-3 font-display text-3xl font-light text-foreground sm:text-4xl">
                  {EVENT.yapeDisplay}
                </p>
                <Button
                  variant="outline"
                  className="mt-5 rounded-full"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(EVENT.yapeNumber);
                      setCopied(true);
                      window.setTimeout(() => setCopied(false), 2500);
                    } catch {
                      setCopied(false);
                    }
                  }}
                >
                  {copied ? <Check /> : <Copy />}
                  {copied ? "Número copiado" : "Copiar número"}
                </Button>
              </div>
            </Reveal>
          </section>

          <section id="rsvp" className="relative z-10 bg-blue-soft/40 px-6 py-12">
            <Reveal>
              <SectionTitle kicker="Te esperamos" title="Confirma tu asistencia" />
              <Rsvp
                prediction={prediction}
                setPrediction={setPrediction}
                message=""
                guestName={guestName}
              />
            </Reveal>
          </section>

          <section className="relative z-10 bg-background px-6 py-12">
            <Reveal>
              <SectionTitle kicker="¿Dónde?" title="Ubicación" />
              <div className="mx-auto mt-7 max-w-md rounded-3xl border border-blue-soft bg-card px-6 py-6 text-center shadow-soft">
                <IconBadge icon={MapPin} tone="blue" className="mx-auto size-12" />
                <p className="mt-3 font-display text-xl font-light text-foreground sm:text-2xl">
                  {EVENT.address}
                </p>
                <p className="mt-2 text-base font-medium text-blue-deep">{EVENT.venue}</p>
              </div>
              <div className="mx-auto mt-6 max-w-3xl -rotate-1 overflow-hidden rounded-3xl border border-blue-soft bg-card p-2 shadow-soft transition duration-500 hover:rotate-0">
                <iframe
                  title="Mapa del evento"
                  src={`https://www.google.com/maps?q=${mapsQuery}&output=embed`}
                  className="h-80 w-full rounded-2xl"
                  loading="lazy"
                />
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-reveal-gradient px-8 py-3 text-sm uppercase tracking-[0.25em] text-primary-foreground shadow-soft transition hover:scale-105"
                >
                  <Navigation className="size-4" /> Cómo llegar
                </a>
                <a
                  href={`https://wa.me/${EVENT.whatsapp}?text=${waText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-blue-deep bg-card px-8 py-3 text-sm uppercase tracking-[0.25em] text-blue-deep transition hover:bg-blue-soft"
                >
                  <MessageCircle className="size-4" /> WhatsApp
                </a>
              </div>
            </Reveal>
          </section>
        </div>
      )}

      {opened && !curtain && <ScrollHint />}

      {!envelopeGone && (
        <div
          className={`bg-balanced fixed inset-0 z-50 overflow-hidden transition-opacity duration-700 ${
            opened ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <Envelope onOpen={open} guestName={guestName} />
        </div>
      )}

      {curtain && (
        <div
          className={`animate-page-in fixed inset-0 z-[60] flex items-center justify-center bg-white px-6 text-center transition-[clip-path] duration-[1100ms] ease-in-out ${
            curtainOut
              ? "pointer-events-none [clip-path:polygon(0%_0%,22%_3%,8%_11%,0%_7%)]"
              : "[clip-path:polygon(0%_0%,100%_0%,100%_100%,0%_100%)]"
          }`}
        >
          <div
            className={`flex flex-col items-center gap-1 transition-all duration-[900ms] ease-out sm:gap-2 ${
              curtainOut || showPhoto
                ? "scale-110 opacity-0 blur-[14px]"
                : "scale-100 opacity-100 blur-[0px]"
            }`}
          >
            <p className="font-display text-4xl font-light leading-snug text-foreground sm:text-6xl lg:text-7xl">
              El gran{" "}
              <span className="text-reveal-gradient font-script not-italic text-5xl leading-[1.05] sm:text-7xl lg:text-8xl">
                tesoro
              </span>{" "}
              de
            </p>
            <p className="text-reveal-gradient font-script not-italic text-6xl leading-[1.05] sm:text-8xl lg:text-9xl">
              Karolhay
            </p>
            <p className="text-reveal-gradient font-script not-italic text-5xl leading-[1.05] sm:text-7xl lg:text-8xl">
              &amp;
            </p>
            <p className="text-reveal-gradient -my-4 px-10 py-4 font-script not-italic text-6xl leading-[1.05] sm:text-8xl lg:text-9xl">
              Julián
            </p>
            <p className="mt-2 font-display text-4xl font-light leading-snug text-foreground sm:text-6xl lg:text-7xl">
              está en camino.
            </p>
          </div>
          {/* Siempre montada (invisible) para que ya esté cargada cuando le toque aparecer. */}
          <div
            className={`absolute inset-0 flex items-center justify-center p-5 transition-all duration-[2000ms] ease-out ${
              showPhoto && !curtainOut ? "scale-100 opacity-100" : "scale-95 opacity-0"
            }`}
          >
            <img
              src={fotoIntro}
              alt={`${EVENT.parents} esperando a su bebé`}
              className="max-h-full max-w-full rounded-3xl object-contain shadow-soft"
            />
          </div>
        </div>
      )}
    </main>
  );
}
