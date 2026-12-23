import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Paint order of the desk after the Fase 4 split. Guards read this, not a single file. */
export const DESK_FILES = [
  "src/components/dashboard/desk.tsx",
  "src/components/dashboard/desk-sector.tsx",
  "src/components/dashboard/use-desk-hash.ts",
  "src/components/dashboard/use-desk-fetch.ts",
  "src/components/dashboard/use-desk-market.ts",
  "src/components/dashboard/desk-llegar.tsx",
  "src/components/dashboard/desk-comunidad.tsx",
  "src/components/dashboard/desk-mercado.tsx",
  "src/components/dashboard/market-widgets.tsx",
  "src/components/dashboard/desk-pie.tsx",
  "src/components/dashboard/desk-soft.tsx",
];

export function readDeskSrc() {
  return DESK_FILES.map((rel) => readFileSync(join(ROOT, rel), "utf8")).join("\n");
}
