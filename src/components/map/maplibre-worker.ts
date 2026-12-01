import { setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

let armed = false;

/**
 * MapLibre 6 resuelve el worker como `./maplibre-gl-worker.mjs?v=<versión>`
 * junto al módulo ya empaquetado (`/assets/…`). Ese archivo no se emite y
 * el navegador recibe 404. Vite sí emite el worker con `?worker&url`.
 * Hay que llamarlo antes de crear el mapa.
 */
export function ensureMapLibreWorker(): void {
  if (armed || typeof window === "undefined") return;
  armed = true;
  if (!workerUrl) return;
  setWorkerUrl(workerUrl);
}
