import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Download, Link2, MessageCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  clearTestWishes,
  downloadRsvpReport,
  generateGuestLinks,
  isAdminTokenValid,
} from "@/lib/admin.functions";

export function AdminPanel({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const check = useServerFn(isAdminTokenValid);
  const download = useServerFn(downloadRsvpReport);
  const clearWishes = useServerFn(clearTestWishes);
  const generate = useServerFn(generateGuestLinks);

  const [allowed, setAllowed] = useState(false);
  const [status, setStatus] = useState("");
  const [names, setNames] = useState("");
  const [links, setLinks] = useState<{ name: string; path: string }[]>([]);

  useEffect(() => {
    let active = true;
    check({ data: { token } })
      .then((ok) => active && setAllowed(ok))
      .catch(() => active && setAllowed(false));
    return () => {
      active = false;
    };
  }, [check, token]);

  if (!allowed) return null;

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
    <div className="mx-auto mt-8 max-w-md space-y-5 rounded-2xl border border-pink-soft bg-card p-6 shadow-soft">
      <h3 className="font-display text-xl font-semibold">Panel de administración</h3>
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" className="rounded-full" onClick={handleDownload}>
          <Download /> Descargar reporte
        </Button>
        <Button type="button" variant="outline" className="rounded-full" onClick={handleClear}>
          <Trash2 /> Borrar mensajes
        </Button>
      </div>
      <div className="space-y-3 border-t border-pink-soft pt-5">
        <label className="block text-sm font-medium" htmlFor="admin-names">
          Nombres para generar links (uno por línea)
        </label>
        <textarea
          id="admin-names"
          rows={4}
          value={names}
          onChange={(event) => setNames(event.target.value)}
          placeholder={"María López\nJosé Pérez"}
          className="max-h-40 w-full resize-none overflow-y-auto rounded-md border border-input bg-card p-3 text-sm outline-none focus:ring-2 focus:ring-pink-soft"
        />
        <Button type="button" variant="outline" className="rounded-full" onClick={handleGenerate}>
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
      </div>
      {status && (
        <p role="status" className="text-sm text-muted-foreground">
          {status}
        </p>
      )}
    </div>
  );
}
