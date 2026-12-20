import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Download, Link2, Trash2 } from "lucide-react";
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
      setLinks(result.links);
      setStatus(`${result.links.length} link(s) listos.`);
    } catch {
      setStatus("No se pudieron generar los links.");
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
          <ul className="space-y-2">
            {links.map((link) => (
              <li key={link.path} className="flex items-center gap-2 text-sm">
                <span className="min-w-0 flex-1 truncate">{link.name}</span>
                <Button
                  type="button"
                  variant="outline"
                  className="shrink-0 rounded-full"
                  onClick={() => handleCopy(link.path)}
                >
                  <Copy /> Copiar
                </Button>
              </li>
            ))}
          </ul>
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
