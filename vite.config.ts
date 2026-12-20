import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";

// Al compartir por un túnel (Cloudflare, ngrok, etc.) el Host ya no es localhost:
// hay que permitirlo y hacer que el HMR salga por wss:443 para que el invitado
// vea los cambios sin recargar. Se activa con la variable VITE_TUNNEL=1.
const throughTunnel = process.env["VITE_TUNNEL"] === "1";

// Config normal de Vite + TanStack Start (sin dependencias externas).
// El plugin de Nitro solo se añade al compilar (build), no en desarrollo.
export default defineConfig(({ command }) => ({
  plugins: [
    tailwindcss(),
    tanstackStart({
      // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
      server: { entry: "server" },
      importProtection: {
        behavior: "error",
        client: { files: ["**/server/**"], specifiers: ["server-only"] },
      },
    }),
    viteReact(),
    ...(command === "build" ? [nitro({ preset: "vercel" })] : []),
  ],
  css: { transformer: "lightningcss" },
  assetsInclude: ["**/*.mpeg"],
  resolve: {
    tsconfigPaths: true,
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    dedupe: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "@tanstack/react-query",
      "@tanstack/query-core",
    ],
  },
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-dom/client",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      // Pre-optimizadas para que Vite no re-empaquete en caliente (eso recarga la
      // página y aborta las peticiones en curso -> "Error: aborted").
      "@tanstack/router-core",
      "@tanstack/router-core/isServer",
      "@tanstack/router-core/ssr/client",
      "seroval",
    ],
    ignoreOutdatedRequests: true,
  },
  server: {
    host: true,
    allowedHosts: true,
    ...(throughTunnel ? { ws: { protocol: "wss", clientPort: 443 } } : {}),
  },
}));
