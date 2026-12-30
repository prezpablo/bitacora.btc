/**
 * URL de Aprender: `?aprender=<área>&paso=<n>`.
 * El hub no lleva esos parámetros. Valores inválidos vuelven al hub, sin tirar.
 * Los hashes viejos (`#historia`, `#cuaderno`, …) siguen valiendo para el scroll-spy.
 */
import { U1_SCENES, U2_SCENES, U3_SCENES } from "./aprender-milestones";
import { langFromQuery, type AppLang } from "@/lib/locale";

export const APRENDER_AREAS = ["cuaderno", "lecturas", "laboratorio"] as const;
export type AprenderArea = (typeof APRENDER_AREAS)[number];

export const CUADERNO_STEPS = 4;
export const LECTURA_STEPS = 5;
/** Entrada `#91` = mapa. `0` es el calentamiento. `1`–`4` son las paradas. */
export const LAB_PASOS = [0, 1, 2, 3, 4] as const;

export const LECTURAS = [
  { paso: 1, id: "conciencia", hash: "conciencia", headingId: "conciencia-title", labelKey: "learnWhat" },
  { paso: 2, id: "historia", hash: "historia", headingId: "historia-title", labelKey: "navHistoria" },
  { paso: 3, id: "minado", hash: "minado", headingId: "minado-title", labelKey: "learnMine" },
  { paso: 4, id: "pulso", hash: "pulso", headingId: "pulso-title", labelKey: "learnToday" },
  { paso: 5, id: "repaso", hash: "repaso", headingId: "repaso-title", labelKey: "learnReview" },
] as const;

export type LecturaId = (typeof LECTURAS)[number]["id"];

/** Marca de lectura. Se guarda solo en el progreso local. */
export type LecturaReadMark = {
  id: LecturaId;
  read: boolean;
  readAt: string | null;
};

export function emptyLecturaReads(): Record<LecturaId, LecturaReadMark> {
  return {
    conciencia: { id: "conciencia", read: false, readAt: null },
    historia: { id: "historia", read: false, readAt: null },
    minado: { id: "minado", read: false, readAt: null },
    pulso: { id: "pulso", read: false, readAt: null },
    repaso: { id: "repaso", read: false, readAt: null },
  };
}

export const CUADERNO_LABS = ["quantum", "lightning", "wallet"] as const;
export type CuadernoLab = (typeof CUADERNO_LABS)[number];

export const SCENE_IDS: readonly string[] = [...U1_SCENES, ...U2_SCENES, ...U3_SCENES];

export type AprenderHub = { kind: "hub" };

export type AprenderAlbum = { kind: "album" };

export type AprenderPlace =
  | AprenderHub
  | AprenderAlbum
  | { kind: "area"; area: "cuaderno"; paso?: 1 | 2 | 3 | 4; antes?: true; escena?: string; mitos?: true; lab?: CuadernoLab }
  | { kind: "area"; area: "lecturas"; paso?: 1 | 2 | 3 | 4 | 5 }
  | { kind: "area"; area: "laboratorio"; paso?: 0 | 1 | 2 | 3 | 4 };

export type HomeSearch = {
  lang?: AppLang;
  aprender?: AprenderArea | "album";
  paso?: number | "antes";
  escena?: string;
  mitos?: 1;
  lab?: CuadernoLab;
};

export const APRENDER_SYNC_EVENT = "bitacora-aprender";

const AREA_SET = new Set<string>(APRENDER_AREAS);
const LAB_SET = new Set<string>(CUADERNO_LABS);
const SCENE_SET = new Set<string>(SCENE_IDS);

/** Hash público → lugar de Aprender. `#faq-seo` queda en Qué es Bitácora. */
export const LEGACY_HASH_PLACE: Readonly<Record<string, AprenderPlace>> = {
  aprender: { kind: "hub" },
  cuaderno: { kind: "area", area: "cuaderno", antes: true },
  conciencia: { kind: "area", area: "lecturas", paso: 1 },
  "faq-seo": { kind: "area", area: "lecturas", paso: 1 },
  historia: { kind: "area", area: "lecturas", paso: 2 },
  minado: { kind: "area", area: "lecturas", paso: 3 },
  pulso: { kind: "area", area: "lecturas", paso: 4 },
  repaso: { kind: "area", area: "lecturas", paso: 5 },
};

function asString(raw: unknown): string | null {
  if (typeof raw === "string") return raw;
  if (typeof raw === "number" && Number.isFinite(raw)) return String(raw);
  if (Array.isArray(raw) && raw.length > 0) return asString(raw[0]);
  return null;
}

function asPaso(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isInteger(raw)) return raw;
  const text = asString(raw);
  if (!text || !/^-?\d+$/.test(text.trim())) return null;
  const n = Number(text.trim());
  return Number.isInteger(n) ? n : null;
}

function asFlag(raw: unknown): boolean {
  if (raw === true || raw === 1) return true;
  const text = asString(raw);
  return text === "1" || text === "true";
}

export function isAprenderArea(raw: unknown): raw is AprenderArea {
  return typeof raw === "string" && AREA_SET.has(raw);
}

export function lecturaByPaso(paso: number) {
  return LECTURAS.find((row) => row.paso === paso) ?? null;
}

export function lecturaByHash(hash: string) {
  const id = hash.replace(/^#/, "");
  if (id === "faq-seo") return LECTURAS[0];
  return LECTURAS.find((row) => row.hash === id) ?? null;
}

export function hashForPlace(place: AprenderPlace): string {
  if (place.kind === "hub") return "aprender";
  if (place.kind === "album") return "album";
  if (place.area === "cuaderno") return "cuaderno";
  if (place.area === "laboratorio") return "laboratorio";
  if (place.paso) return lecturaByPaso(place.paso)?.hash ?? "aprender";
  return "conciencia";
}

export function headingIdForPlace(place: AprenderPlace): string | null {
  if (place.kind === "hub") return "aprender-hub-title";
  if (place.kind === "album") return "album-21-title";
  if (place.area === "cuaderno") {
    if (place.antes) return "antes-de-empezar-title";
    if (place.escena) return `escena-title-${place.escena}`;
    if (place.mitos) return "mitos-title";
    if (place.lab === "quantum") return "cuantica-title";
    if (place.lab === "lightning") return "lightning-lab-title";
    if (place.lab === "wallet") return "wallet-sim-title";
    if (place.paso) return `cuaderno-paso-${place.paso}-title`;
    return "cuaderno-title";
  }
  if (place.area === "laboratorio") {
    if (place.paso === undefined) return "laboratorio-title";
    return `parada-${place.paso}-title`;
  }
  if (place.paso) return lecturaByPaso(place.paso)?.headingId ?? null;
  return "conciencia-title";
}

function pasoAllowed(area: AprenderArea, paso: number): boolean {
  if (area === "cuaderno") return paso >= 1 && paso <= CUADERNO_STEPS;
  if (area === "lecturas") return paso >= 1 && paso <= LECTURA_STEPS;
  return (LAB_PASOS as readonly number[]).includes(paso);
}

/**
 * Lee `aprender` / `paso` / extras.
 * Área o paso inválido → hub. Extra inválido se ignora si el área es válida.
 */
export function parseAprenderPlace(raw: Record<string, unknown> | null | undefined): AprenderPlace {
  if (!raw) return { kind: "hub" };
  const areaRaw = asString(raw.aprender);
  if (!areaRaw) return { kind: "hub" };
  if (areaRaw === "album") return { kind: "album" };
  if (!isAprenderArea(areaRaw)) return { kind: "hub" };

  const pasoRaw = asString(raw.paso);
  const antes = areaRaw === "cuaderno" && pasoRaw === "antes";
  const hasPaso = raw.paso !== undefined && raw.paso !== null && raw.paso !== "" && !antes;
  const paso = hasPaso ? asPaso(raw.paso) : null;
  if (hasPaso && (paso === null || !pasoAllowed(areaRaw, paso))) return { kind: "hub" };

  if (areaRaw === "lecturas") {
    return paso ? { kind: "area", area: "lecturas", paso: paso as 1 | 2 | 3 | 4 | 5 } : { kind: "area", area: "lecturas" };
  }

  if (areaRaw === "laboratorio") {
    return paso === null
      ? { kind: "area", area: "laboratorio" }
      : { kind: "area", area: "laboratorio", paso: paso as 0 | 1 | 2 | 3 | 4 };
  }

  const escenaRaw = asString(raw.escena);
  const escena = escenaRaw && SCENE_SET.has(escenaRaw) ? escenaRaw : undefined;
  const mitos = asFlag(raw.mitos) ? true : undefined;
  const labRaw = asString(raw.lab);
  const lab = labRaw && LAB_SET.has(labRaw) ? (labRaw as CuadernoLab) : undefined;
  return {
    kind: "area",
    area: "cuaderno",
    ...(antes ? { antes: true as const } : {}),
    ...(paso ? { paso: paso as 1 | 2 | 3 | 4 } : {}),
    ...(escena ? { escena } : {}),
    ...(mitos ? { mitos } : {}),
    ...(lab ? { lab } : {}),
  };
}

export function placeFromLegacyHash(hash: string): AprenderPlace | null {
  const id = hash.replace(/^#/, "");
  return LEGACY_HASH_PLACE[id] ?? null;
}

/** Search gana. Si no hay `aprender`, un hash viejo de Aprender ubica el paso. */
export function resolveAprenderPlace(search: Record<string, unknown> | null | undefined, hash = ""): AprenderPlace {
  const fromSearch = parseAprenderPlace(search ?? {});
  if (fromSearch.kind !== "hub" || asString(search?.aprender)) return fromSearch;
  return placeFromLegacyHash(hash) ?? { kind: "hub" };
}

export function searchFromPlace(place: AprenderPlace, lang?: AppLang | null): HomeSearch {
  const next: HomeSearch = {};
  if (lang) next.lang = lang;
  if (place.kind === "hub") return next;
  if (place.kind === "album") {
    next.aprender = "album";
    return next;
  }
  next.aprender = place.area;
  if (place.area === "cuaderno" && place.antes) next.paso = "antes";
  else if (place.paso !== undefined) next.paso = place.paso;
  if (place.area === "cuaderno") {
    if (place.escena) next.escena = place.escena;
    if (place.mitos) next.mitos = 1;
    if (place.lab) next.lab = place.lab;
  }
  return next;
}

/** `validateSearch` de `/`: conserva `?lang=` y los parámetros de Aprender. */
export function retainHomeSearch(raw: Record<string, unknown>): HomeSearch {
  const lang = langFromQuery(raw);
  const place = parseAprenderPlace(raw);
  return searchFromPlace(place, lang);
}

export function samePlace(a: AprenderPlace, b: AprenderPlace): boolean {
  return JSON.stringify(searchFromPlace(a)) === JSON.stringify(searchFromPlace(b));
}

export function sameHomeSearch(a: HomeSearch, b: HomeSearch): boolean {
  return (
    (a.lang ?? "") === (b.lang ?? "") &&
    (a.aprender ?? "") === (b.aprender ?? "") &&
    (a.paso ?? "") === (b.paso ?? "") &&
    (a.escena ?? "") === (b.escena ?? "") &&
    (a.mitos ?? "") === (b.mitos ?? "") &&
    (a.lab ?? "") === (b.lab ?? "")
  );
}

export type HistoryPlan = "noop" | "push" | "replace";

/** No duplica la entrada actual. `replace` queda para el aterrizaje de un hash viejo. */
export function planAprenderHistory(current: AprenderPlace, next: AprenderPlace, mode: "push" | "replace" = "push"): HistoryPlan {
  if (samePlace(current, next)) return "noop";
  return mode;
}

export function stringifyHomeSearch(search: HomeSearch): string {
  const params = new URLSearchParams();
  if (search.lang) params.set("lang", search.lang);
  if (search.aprender) params.set("aprender", search.aprender);
  if (search.paso !== undefined) params.set("paso", String(search.paso));
  if (search.escena) params.set("escena", search.escena);
  if (search.mitos) params.set("mitos", "1");
  if (search.lab) params.set("lab", search.lab);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function hrefForPlace(place: AprenderPlace, lang?: AppLang | null, hash?: string): string {
  const qs = stringifyHomeSearch(searchFromPlace(place, lang));
  const anchor = hash === undefined ? "" : hash ? `#${hash.replace(/^#/, "")}` : "";
  return `/${qs}${anchor}`;
}

export function labViewFromPlace(place: AprenderPlace): "map" | "0" | "1" | "2" | "3" | "4" {
  if (place.kind === "area" && place.area === "laboratorio" && place.paso !== undefined) {
    return String(place.paso) as "0" | "1" | "2" | "3" | "4";
  }
  return "map";
}

export function cuadernoStepFromPlace(place: AprenderPlace): number {
  if (place.kind === "area" && place.area === "cuaderno" && place.paso) return place.paso - 1;
  return 0;
}

export function placeOpensOnboarding(place: AprenderPlace): boolean {
  return place.kind === "area" && place.area === "cuaderno" && Boolean(place.antes);
}

export function cuadernoDisplayStep(place: AprenderPlace): number | null {
  if (place.kind !== "area" || place.area !== "cuaderno") return null;
  if (place.antes) return 1;
  if (place.paso) return place.paso + 1;
  return null;
}

export function placeIsStep(place: AprenderPlace): boolean {
  if (place.kind === "album") return true;
  if (place.kind !== "area") return false;
  if (place.paso !== undefined) return true;
  return place.area === "cuaderno" && Boolean(place.antes || place.escena || place.mitos || place.lab);
}

export function placeIsInside(place: AprenderPlace): boolean {
  return place.kind === "area" || place.kind === "album";
}

/** Vecinos del paso actual. Laboratorio: entrada, parada 0, luego 1–4. */
export function neighborPlaces(place: AprenderPlace): { prev: AprenderPlace | null; next: AprenderPlace | null } {
  if (place.kind !== "area") return { prev: null, next: null };
  if (place.area === "lecturas") {
    const paso = place.paso ?? 1;
    return {
      prev: paso > 1 ? { kind: "area", area: "lecturas", paso: (paso - 1) as 1 | 2 | 3 | 4 | 5 } : { kind: "area", area: "lecturas" },
      next: paso < 5 ? { kind: "area", area: "lecturas", paso: (paso + 1) as 1 | 2 | 3 | 4 | 5 } : null,
    };
  }
  if (place.area === "cuaderno") {
    if (place.antes) {
      return {
        prev: null,
        next: { kind: "area", area: "cuaderno", paso: 1 },
      };
    }
    const paso = place.paso ?? 1;
    return {
      prev: paso > 1 ? { kind: "area", area: "cuaderno", paso: (paso - 1) as 1 | 2 | 3 | 4 } : { kind: "area", area: "cuaderno", antes: true },
      next: paso < 4 ? { kind: "area", area: "cuaderno", paso: (paso + 1) as 1 | 2 | 3 | 4 } : null,
    };
  }
  const order: Array<0 | 1 | 2 | 3 | 4 | undefined> = [undefined, 0, 1, 2, 3, 4];
  const index = order.findIndex((paso) => paso === place.paso);
  const prevPaso = index > 0 ? order[index - 1] : undefined;
  const nextPaso = index >= 0 && index < order.length - 1 ? order[index + 1] : undefined;
  return {
    prev: index <= 0 ? null : prevPaso === undefined ? { kind: "area", area: "laboratorio" } : { kind: "area", area: "laboratorio", paso: prevPaso },
    next: nextPaso === undefined ? null : { kind: "area", area: "laboratorio", paso: nextPaso },
  };
}
