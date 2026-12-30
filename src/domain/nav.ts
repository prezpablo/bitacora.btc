/**
 * Información de arquitectura de la bitácora (D-NAV).
 * El header y el pie solo pintan: las salas viven en `ROOMS`.
 * D-NAV-01: 4 destinos.
 * D-NAV-02: Aprender = #aprender (conciencia + historia + minado + pulso + repaso).
 * D-NAV-03: Red vive dentro de Mercado.
 * D-NAV-04: Sumate del header es CTA a Telegram de Consciencia Bitcoin, no un 5º destino.
 * D-CTA: QR / Apoyá con sats vive en `#aportes`, no junto a Sumate.
 *
 * Decidido el 14/12/2026:
 * las salas van a tener rutas `/aprender`, `/comunidad` y `/mercado` (`route` queda null).
 * Soberanía vive en Aprender, bajo «Hacia dónde vamos», marcada como propuesta
 * (`proposal` en `HashLocation`).
 * Contacto y Contribuí viven en Comunidad.
 * El pie guarda `#datos`. Las cuatro salas se recorren en un solo scroll.
 */
import type { CopyKey } from "@/lib/i18n";

export type NavItem = {
  id: string;
  hash: string;
  href?: string;
  label?: CopyKey;
};

export type DeskSector = "llegar" | "comunidad" | "mercado" | "pie";

export type RoomId = "mapa" | "aprender" | "comunidad" | "mercado";

/** Ruta real de la sala. Null hasta que deje el ancla. */
export type RoomRoute = `/${string}` | null;

export type LangId = "es" | "pt" | "en";

export type Language = {
  id: LangId;
  label: string;
  short: string;
};

/** ES, PT, EN. El orden es el de los botones. */
export const LANGUAGES: readonly Language[] = [
  { id: "es", label: "Español", short: "ES" },
  { id: "pt", label: "Português", short: "PT" },
  { id: "en", label: "English", short: "EN" },
];

/**
 * A dónde manda un ancla hoy.
 * `section` null: el hash es la sala. `room` null: se pinta en el pie, sin pestaña.
 */
export type HashProposal = {
  room: RoomId;
  /** Sección bajo la cual queda. */
  under: string;
};

export type HashLocation = {
  room: RoomId | null;
  section: string | null;
  /** Soberanía: propuesta bajo «Hacia dónde vamos» en Aprender. */
  proposal?: HashProposal;
};

export type RoomSection = {
  id: string;
  hash: string;
  /** Clave i18n del chip. Sin clave, la sección no tiene pestaña (faq-seo). */
  label?: CopyKey;
  /** Mudanza marcada como propuesta. Hoy solo Soberanía. */
  proposal?: HashProposal;
};

export type Room = {
  id: RoomId;
  hash: string;
  /** Clave i18n de la barra principal. */
  label: CopyKey;
  /** Mapa y Aprender comparten la sala de scroll `llegar`. */
  sector: Exclude<DeskSector, "pie">;
  route: RoomRoute;
  /** Sub-secciones en el orden en que se pintan hoy. */
  sections: readonly RoomSection[];
  /** El elemento de la sala entra en el subrayado, también el hub de Aprender. */
  spySelf: boolean;
  /** La sala es el primer chip del hub (Mercado). */
  hubSelf?: boolean;
  /** Copy del chip de la sala, cuando no es la de la barra. */
  hubLabel?: CopyKey;
};

export const ROOMS: readonly Room[] = [
  {
    id: "mapa",
    hash: "mapa",
    label: "navMapa",
    sector: "llegar",
    route: null,
    spySelf: true,
    sections: [],
  },
  {
    id: "aprender",
    hash: "aprender",
    label: "navAprender",
    sector: "llegar",
    route: null,
    spySelf: true,
    sections: [
      { id: "cuaderno", hash: "cuaderno" },
      { id: "conciencia", hash: "conciencia", label: "learnWhat" },
      { id: "faq-seo", hash: "faq-seo" },
      { id: "historia", hash: "historia", label: "navHistoria" },
      { id: "minado", hash: "minado", label: "learnMine" },
      { id: "pulso", hash: "pulso", label: "learnToday" },
      { id: "repaso", hash: "repaso", label: "learnReview" },
      { id: "roadmap", hash: "roadmap" },
      {
        id: "soberania",
        hash: "soberania",
        proposal: { room: "aprender", under: "roadmap" },
      },
    ],
  },
  {
    id: "comunidad",
    hash: "comunidad",
    label: "navComunidad",
    sector: "comunidad",
    route: null,
    spySelf: true,
    sections: [
      { id: "anuncios", hash: "anuncios", label: "hubAds" },
      { id: "eventos", hash: "eventos", label: "hubEvents" },
      { id: "experiencias", hash: "experiencias", label: "hubExperiences" },
      { id: "feed", hash: "feed", label: "hubFeed" },
      { id: "contacto", hash: "contacto" },
      { id: "aportes", hash: "aportes" },
    ],
  },
  {
    id: "mercado",
    hash: "mercado",
    label: "navMercado",
    sector: "mercado",
    route: null,
    spySelf: true,
    hubSelf: true,
    hubLabel: "mercadoTitle",
    sections: [{ id: "red", hash: "red", label: "redTitle" }],
  },
];

export function roomById(id: RoomId): Room {
  const room = ROOMS.find((item) => item.id === id);
  if (!room) throw new Error(`sala desconocida: ${id}`);
  return room;
}

function hubItems(room: Room): NavItem[] {
  const self = room.hubSelf ? [{ id: room.id, hash: room.hash }] : [];
  const chips = room.sections
    .filter((section) => section.label)
    .map((section) => ({ id: section.id, hash: section.hash }));
  return [...self, ...chips];
}

export const PRIMARY_NAV: readonly NavItem[] = ROOMS.map((room) => ({
  id: room.id,
  hash: room.hash,
}));

export const LEARN_HUB: readonly NavItem[] = hubItems(roomById("aprender"));
export const COMMUNITY_HUB: readonly NavItem[] = hubItems(roomById("comunidad"));
export const MARKET_HUB: readonly NavItem[] = hubItems(roomById("mercado"));

/** Anclas de Aprender, en el orden de la página. FAQ vive dentro de Qué es y no tiene chip. */
export const LEARN_SECTION_IDS: readonly string[] = roomById("aprender").sections.map(
  (section) => section.id,
);

/** Secciones que el subrayado puede ver, en el orden de la página. */
export const SPY_SECTION_IDS: readonly string[] = ROOMS.flatMap((room) => [
  ...(room.spySelf ? [room.id] : []),
  ...room.sections.map((section) => section.id),
]);

/** Salas con hub pegajoso. El mapa no entra: no tiene chip row. */
export const HUB_ROOM_SELECTOR = ROOMS.filter((room) => hubItems(room).length > 0)
  .map((room) => `#${room.id}`)
  .join(", ");

export function roomHub(id: RoomId): {
  kicker: CopyKey;
  fallbackHash: string;
  parentHash?: string;
} {
  const room = roomById(id);
  const items = hubItems(room);
  const selfIsChip = items.some((item) => item.hash === room.hash);
  return {
    kicker: room.label,
    fallbackHash: items[0]?.hash ?? room.hash,
    ...(items.length > 0 && !selfIsChip ? { parentHash: room.hash } : {}),
  };
}

/** Clave i18n del chip de una sub-sección, o de la sala cuando ella es chip. */
export function sectionLabel(id: string): CopyKey | undefined {
  for (const room of ROOMS) {
    if (room.hubSelf && room.id === id) return room.hubLabel ?? room.label;
    const section = room.sections.find((item) => item.id === id);
    if (section?.label) return section.label;
  }
  return undefined;
}

/**
 * Anclas del pie, sin sala.
 * «Hacia dónde vamos» es `#roadmap` (id de nav `hacia`), no `#hacia-donde-vamos`.
 * El QR de contribuir es `#aportes`, no `#contribui`.
 */
const PIE_HASHES = [{ hash: "datos", section: "datos" }] as const;

function buildHashMap(): Readonly<Record<string, HashLocation>> {
  const map: Record<string, HashLocation> = {};
  for (const room of ROOMS) {
    map[room.hash] = { room: room.id, section: null };
    for (const section of room.sections) {
      map[section.hash] = {
        room: room.id,
        section: section.id,
        ...(section.proposal ? { proposal: section.proposal } : {}),
      };
    }
  }
  for (const row of PIE_HASHES) {
    map[row.hash] = { room: null, section: row.section };
  }
  return map;
}

/** Único mapa hash → sala + sección. Las claves no llevan `#`. */
export const OLD_HASH_MAP: Readonly<Record<string, HashLocation>> = buildHashMap();

export function hashLocation(hash: string): HashLocation | null {
  const id = hash.replace(/^#/, "");
  return OLD_HASH_MAP[id] ?? null;
}

export function hashesOfSector(sector: Exclude<DeskSector, "pie">): readonly string[] {
  const ids: string[] = sector === "llegar" ? [""] : [];
  for (const [hash, loc] of Object.entries(OLD_HASH_MAP)) {
    if (!loc.room) continue;
    if (roomById(loc.room).sector !== sector) continue;
    ids.push(hash);
  }
  return ids;
}

export function sectorOf(hash: string): DeskSector {
  const id = hash.replace(/^#/, "");
  if (!id) return "llegar";
  const loc = OLD_HASH_MAP[id];
  if (!loc?.room) return "pie";
  return roomById(loc.room).sector;
}

/**
 * El hash no viaja al servidor. Este script corre en el head, antes del primer
 * pintado, y marca la sala para que el CSS no muestre Llegar y después la cambie.
 */
export function deskSectorBootScript(): string {
  const map: Record<string, DeskSector> = {};
  for (const hash of Object.keys(OLD_HASH_MAP)) map[hash] = sectorOf(hash);
  return `(function(){try{var m=${JSON.stringify(map)};var h=(location.hash||"").replace(/^#/,"");document.documentElement.setAttribute("data-desk",m[h]||"llegar");}catch(e){}})();`;
}

/** What the primary bar underlines. `#datos` stays in the pie and underlines nothing. */
export function spyOf(hash: string): string {
  const id = hash.replace(/^#/, "") || "mapa";
  return OLD_HASH_MAP[id]?.room ?? "";
}

/** Pie: rumbo y contacto. Los hashes viven en Aprender y Comunidad. Privacidad vive en Legal. */
export const UTILITY_NAV: readonly NavItem[] = [
  { id: "hacia", hash: "roadmap", label: "navHacia" },
  { id: "contacto", hash: "contacto", label: "navContacto" },
];

/** Telegram de Consciencia Bitcoin (pie). */
export const TELEGRAM_COMMUNITY = "https://t.me/+hdBuy78MUuZiYjhh";

export const LEGAL_NAV: readonly NavItem[] = [
  { id: "privacidad", hash: "privacidad", label: "navShortLegal" },
  { id: "contacto", hash: "contacto", label: "navContacto" },
];

export type FooterLink = {
  id: string;
  /** Ruta de inicio (`/#mapa`, `/#id`) o URL externa. `?lang=` se agrega al pintar. */
  href: string;
  label: CopyKey;
  short?: CopyKey;
  external?: boolean;
};

/** Mismos destinos y el mismo href que el pie pintaba a mano. Mapa usa el ancla de la sala. */
export const FOOTER_PROJECT_LINKS: readonly FooterLink[] = [
  { id: "mapa", href: "/#mapa", label: "navMapa" },
  { id: "hacia", href: "/#roadmap", label: "navHacia", short: "footerHaciaShort" },
  { id: "datos", href: "/#datos", label: "footerDatos" },
  { id: "soberania", href: "/#soberania", label: "sovTitle" },
];

export const FOOTER_COMMUNITY_LINKS: readonly FooterLink[] = [
  { id: "contacto", href: "/#contacto", label: "navContacto" },
  {
    id: "telegram",
    href: TELEGRAM_COMMUNITY,
    label: "joinTelegram",
    short: "footerJoinShort",
    external: true,
  },
  { id: "aportes", href: "/#aportes", label: "navAportes" },
];

export const FOOTER_PROJECT = FOOTER_PROJECT_LINKS.map((link) => link.id);
export const FOOTER_COMMUNITY = FOOTER_COMMUNITY_LINKS.map((link) => link.id);
export const FOOTER_LEGAL = [
  "aviso",
  "privacidad",
  "cookies",
  "accesibilidad",
  "terminos",
] as const;

/** Clave i18n de una pestaña de la barra (sala, pie o legal). */
export function navLabel(id: string): CopyKey {
  const room = ROOMS.find((item) => item.id === id);
  if (room) return room.label;
  const extra = [...UTILITY_NAV, ...LEGAL_NAV].find((item) => item.id === id);
  return extra?.label ?? "navMapa";
}

/** Subrayado de la barra a partir del hash. #historia queda en Aprender, no en Mapa. */
export function navUnderline(hash: string, legal = false): string {
  const id = hash.replace(/^#/, "") || (legal ? "privacidad" : "mapa");
  if (legal) return id;
  return spyOf(id) || "mapa";
}

/**
 * `?aprender=` abre un área o un paso y el hash puede seguir vacío.
 * Sin hash, el subrayado viejo cae en Mapa.
 */
export function navUnderlineForLocation(hash: string, search = "", legal = false): string {
  if (!legal) {
    const raw = search.startsWith("?") ? search.slice(1) : search;
    const area = new URLSearchParams(raw).get("aprender");
    if (area === "cuaderno" || area === "lecturas" || area === "laboratorio") return "aprender";
  }
  return navUnderline(hash, legal);
}

/** La sección de Aprender que cruza la línea de lectura. Vacío si ninguna está a la vista. */
export function learnSectionInPort(
  rows: readonly { id: string; top: number; bottom: number }[],
  portTop: number,
): string {
  const line = portTop + 160;
  let current = "";
  for (const row of rows) {
    if (row.top <= line && row.bottom > line) current = row.id;
  }
  return current;
}

/** FAQ no tiene chip propio: queda en Qué es Bitácora. */
export function learnChipId(sectionId: string): string {
  const id = sectionId.replace(/^#/, "");
  const aprender = roomById("aprender");
  const index = aprender.sections.findIndex((section) => section.id === id || section.hash === id);
  if (index < 0) return id;
  const section = aprender.sections[index];
  if (section?.label) return section.id;
  for (let i = index - 1; i >= 0; i--) {
    const prev = aprender.sections[i];
    if (prev?.label) return prev.id;
  }
  return id;
}

/**
 * Sección que ocupa el tope de la sala.
 * El mapa queda arriba de Aprender: si ya se fue de la vista, no sigue subrayado.
 */
export function sectionInPort(
  rows: readonly { id: string; top: number; bottom: number }[],
  portTop: number,
): string {
  let current = "";
  const edge = portTop + 24;
  for (const row of rows) {
    if (row.top <= portTop + 140 && row.bottom > edge) current = row.id;
  }
  return current;
}

/**
 * Qué chip del hub está encendido.
 * En la raíz de la sala (hash vacío, el de la sala o el de entrada) queda el primero.
 * Fuera de la sala, ninguno.
 */
export function hubChipOn(
  hash: string,
  itemHash: string,
  fallbackHash: string,
  parentHash?: string,
): boolean {
  const id = hash.replace(/^#/, "");
  const root = id === "" || id === fallbackHash || (parentHash !== undefined && id === parentHash);
  return id === itemHash || (root && itemHash === fallbackHash);
}

/** Ancla de esta página. Un enlace a otro sitio, aunque termine en #, no se queda acá. */
export function internalHash(href: string, here: { origin: string; pathname: string }): string {
  if (!href || href.startsWith("mailto:") || href.startsWith("tel:")) return "";
  if (href.startsWith("#")) return href.slice(1);
  try {
    const u = new URL(href, here.origin);
    if (u.origin !== here.origin) return "";
    if (u.pathname === (here.pathname || "/") && u.hash) return u.hash.slice(1);
  } catch {
    return "";
  }
  return "";
}
