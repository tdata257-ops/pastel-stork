import { useRef, useState, type ComponentType, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Baby,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  Download,
  Heart,
  Link2,
  MessageCircle,
  Search,
  Trash2,
  UserCheck,
  UserX,
  UsersRound,
} from "lucide-react";
import { Countdown } from "@/components/invite/Countdown";
import { Button } from "@/components/ui/button";
import { EVENT } from "@/config/event";
import {
  clearTestWishes,
  downloadRsvpReport,
  generateGuestLinks,
  getAdminSummary,
} from "@/lib/admin.functions";
import { wishesQuery } from "@/lib/wishes-query";

type GuestLink = { name: string; path: string };
type Rsvp = {
  full_name: string;
  attending: boolean;
  companions: number;
  prediction: string | null;
  created_at: string;
};

const PREDICTION_LABEL: Record<string, string> = { nino: "Niño", nina: "Niña" };
const TH = "px-2 py-3 font-medium sm:px-4";
const TD = "px-2 py-3 sm:px-4";
const CARD = "rounded-2xl border border-border bg-card p-5 shadow-soft";

// Panel exclusivo del administrador: se muestra en lugar de la invitación.
export function AdminPanel({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const fetchSummary = useServerFn(getAdminSummary);
  const download = useServerFn(downloadRsvpReport);
  const clearWishes = useServerFn(clearTestWishes);
  const generate = useServerFn(generateGuestLinks);

  const [status, setStatus] = useState("");
  const [names, setNames] = useState("");
  const [links, setLinks] = useState<GuestLink[]>([]);
  const [query, setQuery] = useState("");
  const carousel = useRef<HTMLUListElement>(null);

  // El propio resumen valida el token: si es incorrecto, el servidor responde con error.
  const summary = useQuery({
    queryKey: ["admin-summary", token],
    queryFn: () => fetchSummary({ data: { token } }),
    retry: false,
    staleTime: 30_000,
  });

  // Mensajes que los invitados dejan en la invitación.
  const wishes = useQuery(wishesQuery());

  if (summary.isError) {
    return (
      <Shell>
        <p className="py-20 text-center text-muted-foreground">
          Enlace no válido. Revisa el token de administrador.
        </p>
      </Shell>
    );
  }
  if (summary.isPending) {
    return (
      <Shell>
        <p className="py-20 text-center text-muted-foreground">Cargando panel…</p>
      </Shell>
    );
  }

  const rows: Rsvp[] = summary.data.rows;
  const attending = rows.filter((row) => row.attending);
  const companions = attending.reduce((sum, row) => sum + row.companions, 0);
  const boys = rows.filter((row) => row.prediction === "nino").length;
  const girls = rows.filter((row) => row.prediction === "nina").length;
  const visible = rows.filter((row) =>
    row.full_name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const handleDownload = async () => {
    setStatus("Generando reporte...");
    try {
      const report = await download({ data: { token } });
      const bytes = Uint8Array.from(atob(report.content), (char) => char.charCodeAt(0));
      const url = URL.createObjectURL(
        new Blob([bytes], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = report.filename;
      anchor.click();
      URL.revokeObjectURL(url);
      setStatus("Reporte descargado.");
    } catch {
      setStatus("No se pudo generar el reporte.");
    }
  };

  const handleClear = async () => {
    if (!window.confirm("¿Borrar TODOS los mensajes del carrusel? No se puede deshacer.")) return;
    setStatus("Borrando mensajes...");
    try {
      await clearWishes({ data: { token } });
      await queryClient.invalidateQueries({ queryKey: ["public-wishes"] });
      setStatus("Mensajes de prueba borrados.");
    } catch {
      setStatus("No se pudieron borrar los mensajes.");
    }
  };

  const handleGenerate = async () => {
    const list = names
      .split("\n")
      .map((name) => name.trim())
      .filter(Boolean);
    if (!list.length) return setStatus("Escribe al menos un nombre.");
    setStatus("Generando links...");
    try {
      const result = await generate({ data: { token, names: list } });
      // Los nuevos se suman a la lista; un nombre repetido no se duplica.
      const merged = [...new Map([...links, ...result.links].map((l) => [l.path, l])).values()];
      setLinks(merged);
      setNames("");
      setStatus(`${merged.length} link(s) en la lista.`);
    } catch (error) {
      const reason = error instanceof Error ? error.message : "";
      setStatus(`No se pudieron generar los links. ${reason}`);
    }
  };

  const handleCopy = async (path: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setStatus("Link copiado.");
    } catch {
      setStatus("No se pudo copiar el link.");
    }
  };

  const slide = (direction: 1 | -1) => {
    const el = carousel.current;
    el?.scrollBy({ left: direction * el.clientWidth, behavior: "smooth" });
  };

  const handleCopyAll = async () => {
    const text = links
      .map((link) => `${link.name}: ${window.location.origin}${link.path}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setStatus(`${links.length} link(s) copiados.`);
    } catch {
      setStatus("No se pudieron copiar los links.");
    }
  };

  return (
    <Shell>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-reveal-gradient text-primary-foreground shadow-soft">
            <Baby className="size-6" strokeWidth={1.8} />
          </span>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-muted-foreground">
              Panel de administración
            </p>
            <h1 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
              {EVENT.parents}
            </h1>
          </div>
        </div>
        <Button type="button" className="rounded-full" onClick={handleDownload}>
          <Download /> Descargar reporte Excel
        </Button>
      </header>

      <section className={`${CARD} space-y-4 text-center max-sm:px-2`}>
        <div>
          <h2 className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.25em] text-pink-deep">
            <Clock3 className="size-4" /> Falta para el evento
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {EVENT.dateLabel} · {EVENT.timeLabel}
          </p>
        </div>
        <Countdown />
      </section>

      <section className={`${CARD} space-y-4`}>
        <div>
          <h2 className="font-display text-xl font-semibold">Links para invitados</h2>
          <label className="block text-xs text-muted-foreground" htmlFor="admin-names">
            Un nombre por línea. Los nuevos se suman a la lista.
          </label>
        </div>
        <textarea
          id="admin-names"
          rows={4}
          value={names}
          onChange={(event) => setNames(event.target.value)}
          placeholder={"María López\nJosé Pérez"}
          className="max-h-40 w-full resize-none overflow-y-auto rounded-xl border border-input bg-card p-3 text-sm outline-none focus:ring-2 focus:ring-pink-soft"
        />
        <Button type="button" className="rounded-full" onClick={handleGenerate}>
          <Link2 /> Generar links
        </Button>

        {links.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-3">
              <Button type="button" variant="outline" className="rounded-full" onClick={handleCopyAll}>
                <Copy /> Copiar todos ({links.length})
              </Button>
              <Button type="button" variant="ghost" className="rounded-full" onClick={() => setLinks([])}>
                Vaciar lista
              </Button>
            </div>
            {/* Alto fijo con scroll propio para que muchos invitados no alarguen la página. */}
            <ul className="max-h-72 space-y-2 overflow-y-auto overscroll-contain pr-1">
              {links.map((link) => (
                <li
                  key={link.path}
                  className="flex items-center gap-2 rounded-xl border border-blue-soft p-2 pl-3 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{link.name}</p>
                    <a
                      href={link.path}
                      target="_blank"
                      rel="noreferrer"
                      className="block truncate text-xs text-blue-deep underline"
                    >
                      {window.location.origin + link.path}
                    </a>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="shrink-0 rounded-full"
                    aria-label={`Copiar link de ${link.name}`}
                    title="Copiar"
                    onClick={() => handleCopy(link.path)}
                  >
                    <Copy />
                  </Button>
                  <Button asChild variant="outline" size="icon" className="shrink-0 rounded-full">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`Hola ${link.name}, esta es tu invitación: ${window.location.origin}${link.path}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Enviar a ${link.name} por WhatsApp`}
                      title="WhatsApp"
                    >
                      <MessageCircle />
                    </a>
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={UserCheck} label="Asistirán" value={attending.length} hint="confirmados" tone="pink" />
        <Stat
          icon={UsersRound}
          label="Personas en total"
          value={attending.length + companions}
          hint={`incluye ${companions} acompañante(s)`}
          tone="blue"
        />
        <Stat icon={Heart} label="Niño / Niña" value={`${boys} / ${girls}`} hint="predicciones" tone="blue" />
        <Stat
          icon={UserX}
          label="No asistirán"
          value={rows.length - attending.length}
          hint="respuestas"
          tone="pink"
        />
      </section>

      <section className={`${CARD} space-y-4`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold">Confirmaciones</h2>
            <p className="text-xs text-muted-foreground">
              Vista previa del reporte · {visible.length} de {rows.length}
            </p>
          </div>
          <label className="relative block sm:w-64">
            <span className="sr-only">Buscar invitado</span>
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar invitado"
              className="w-full rounded-full border border-input bg-card py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-pink-soft"
            />
          </label>
        </div>
        {visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {rows.length === 0 ? "Aún no hay confirmaciones." : "Sin resultados."}
          </p>
        ) : (
          <div className="max-h-96 overflow-auto overscroll-contain rounded-xl border border-border">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 bg-pink-soft text-xs uppercase tracking-wider text-pink-deep">
                <tr>
                  <th className={TH}>Nombre</th>
                  <th className={TH}>Asiste</th>
                  <th className={TH}>Acomp.</th>
                  <th className={TH}>Predicción</th>
                  <th className={`${TH} hidden sm:table-cell`}>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row, index) => (
                  <tr key={`${row.created_at}-${index}`} className="border-t border-border/60">
                    <td className={`${TD} font-medium`}>{row.full_name}</td>
                    <td className={TD}>
                      <span
                        className={`inline-block rounded-full px-3 py-0.5 text-xs font-medium ${row.attending ? "bg-pink-soft text-pink-deep" : "bg-muted text-muted-foreground"}`}
                      >
                        {row.attending ? "Sí" : "No"}
                      </span>
                    </td>
                    <td className={`${TD} tabular-nums`}>{row.attending ? row.companions : "—"}</td>
                    <td className={TD}>
                      {row.prediction ? PREDICTION_LABEL[row.prediction] : "—"}
                    </td>
                    <td className={`${TD} hidden whitespace-nowrap text-muted-foreground sm:table-cell`}>
                      {new Date(row.created_at).toLocaleString("es-PE", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={`${CARD} space-y-4`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold">Mensajes de los invitados</h2>
            <p className="text-xs text-muted-foreground">{wishes.data?.length ?? 0} mensaje(s)</p>
          </div>
          {!!wishes.data?.length && (
            <Button type="button" variant="outline" className="rounded-full" onClick={handleClear}>
              <Trash2 /> Borrar todos
            </Button>
          )}
        </div>
        {wishes.isError ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No se pudieron cargar los mensajes.
          </p>
        ) : !wishes.data?.length ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {wishes.isPending ? "Cargando mensajes…" : "Aún no hay mensajes."}
          </p>
        ) : (
          <ul
            ref={carousel}
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2"
          >
            {wishes.data.map((wish) => (
              <li
                key={wish.id}
                className="flex shrink-0 basis-full snap-start flex-col rounded-xl border border-pink-soft bg-card p-4 sm:basis-[calc(50%-0.375rem)]"
              >
                <p className="max-h-40 overflow-y-auto whitespace-pre-line break-words text-sm leading-relaxed text-foreground">
                  {wish.message}
                </p>
                <div className="mt-auto flex items-baseline justify-between gap-2 pt-3 text-xs">
                  <span className="min-w-0 truncate font-medium text-pink-deep">
                    {wish.guest_name}
                  </span>
                  <span className="shrink-0 text-muted-foreground">
                    {new Date(wish.created_at).toLocaleDateString("es-PE", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
        {(wishes.data?.length ?? 0) > 1 && (
          <div className="flex justify-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="rounded-full"
              aria-label="Mensaje anterior"
              onClick={() => slide(-1)}
            >
              <ChevronLeft />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="rounded-full"
              aria-label="Mensaje siguiente"
              onClick={() => slide(1)}
            >
              <ChevronRight />
            </Button>
          </div>
        )}
      </section>

      {/* Aviso flotante: se ve sin importar en qué parte del panel estés. */}
      {status && (
        <p
          role="status"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto w-fit max-w-full rounded-full border border-blue-soft bg-card px-5 py-2 text-center text-sm shadow-soft"
        >
          {status}
        </p>
      )}
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="bg-balanced min-h-screen px-4 pb-20 pt-8 sm:px-8">
      <div className="mx-auto max-w-4xl space-y-6">{children}</div>
    </main>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  hint: string;
  tone: "pink" | "blue";
}) {
  const color = tone === "pink" ? "bg-pink-soft text-pink-deep" : "bg-blue-soft text-blue-deep";
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
      <span className={`flex size-9 items-center justify-center rounded-full ${color}`}>
        <Icon className="size-4" />
      </span>
      <p className="mt-3 font-display text-3xl font-semibold tabular-nums text-foreground">{value}</p>
      <p className="text-sm font-medium text-foreground">{label}</p>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
