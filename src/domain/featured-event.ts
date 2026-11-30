import {
  FEATURED_EVENTS,
  type EventLang,
  type FeaturedEvent,
  type LangText,
} from "../content/featured-events.ts";

export type {
  EventLang,
  FeaturedCredit,
  FeaturedCtaLabel,
  FeaturedEvent,
  FeaturedImage,
  FeaturedLinks,
  FeaturedWindow,
  LangText,
} from "../content/featured-events.ts";
export { FEATURED_EVENTS } from "../content/featured-events.ts";

export type AppLang = "es" | "en" | "pt";

const OFFSET = /(?:Z|[+-]\d{2}:\d{2})$/;
const HTTPS = /^https:\/\/\S+$/;
const TRACKING =
  /(?:^|[?&])(utm_[^=&#]*|fbclid|gclid|gclsrc|dclid|mc_eid|mc_cid|igshid|vero_id|_hsenc|_hsmi|mkt_tok)=/i;

export type FeaturedLinkKind = "event" | "tickets" | "agenda";

export type FeaturedLink = {
  kind: FeaturedLinkKind;
  href: string;
};

/** Instante absoluto. Rechaza una fecha sin zona: el servidor no decide la hora. */
export function featuredEndMs(iso: string): number | null {
  if (!OFFSET.test(iso)) return null;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : null;
}

function featuredNowMs(now: Date | number | string): number | null {
  const ms = typeof now === "number" ? now : now instanceof Date ? now.getTime() : Date.parse(now);
  return Number.isFinite(ms) ? ms : null;
}

/** Cierre del tramo vigente, o `endsAt` si el evento no declara tramos. `null` si no está en pantalla. */
function activeEndMs(event: FeaturedEvent, ms: number): number | null {
  if (event.windows?.length) {
    let best: number | null = null;
    for (const window of event.windows) {
      const from = featuredEndMs(window.startsAt);
      const until = featuredEndMs(window.endsAt);
      if (from == null || until == null || ms < from || ms >= until) continue;
      if (best == null || until < best) best = until;
    }
    return best;
  }
  const end = featuredEndMs(event.endsAt);
  if (end == null || ms >= end) return null;
  return end;
}

/** El que cierra antes, entre los que están en pantalla. En el instante de cierre, ya no.
 *  Con `windows`, solo cuenta el tramo que contiene a `now`.
 *  `variant: "special"` no entra: se muestra aparte, arriba. */
export function pickFeatured(
  now: Date | number | string = new Date(),
  events: readonly FeaturedEvent[] = FEATURED_EVENTS,
): FeaturedEvent | null {
  const ms = featuredNowMs(now);
  if (ms == null) return null;
  let next: FeaturedEvent | null = null;
  let nextEnd = Infinity;
  for (const event of events) {
    if (event.variant === "special") continue;
    const end = activeEndMs(event, ms);
    if (end == null || end >= nextEnd) continue;
    next = event;
    nextEnd = end;
  }
  return next;
}

/** Especiales que todavía no cerraron, el que cierra antes primero. */
export function pickSpecialFeatured(
  now: Date | number | string = new Date(),
  events: readonly FeaturedEvent[] = FEATURED_EVENTS,
): FeaturedEvent[] {
  const ms = featuredNowMs(now);
  if (ms == null) return [];
  const open: FeaturedEvent[] = [];
  for (const event of events) {
    if (event.variant !== "special") continue;
    const end = featuredEndMs(event.endsAt);
    if (end == null || ms >= end) continue;
    open.push(event);
  }
  open.sort((a, b) => (featuredEndMs(a.endsAt) ?? 0) - (featuredEndMs(b.endsAt) ?? 0));
  return open;
}

const LINK_ORDER: readonly FeaturedLinkKind[] = ["event", "tickets", "agenda"];

/** https limpio, o vacío. Rechaza seguimiento, usuario en la URL y esquemas que no sean https. */
export function featuredHref(raw: string | undefined): string {
  const href = raw?.trim() ?? "";
  if (!HTTPS.test(href) || TRACKING.test(href)) return "";
  try {
    const url = new URL(href);
    if (url.username || url.password || url.protocol !== "https:") return "";
  } catch {
    return "";
  }
  return href;
}

/** Ruta de este sitio. Un https externo no se usa: el navegador no pide el archivo a un tercero. */
export function siteAsset(raw: string | undefined): string {
  const value = raw?.trim() ?? "";
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("://") ||
    value.includes("\\")
  )
    return "";
  return value;
}

/** Solo https, en orden Página / Entradas / Agenda. Una URL repetida no se pinta dos veces. */
export function featuredLinks(event: FeaturedEvent): FeaturedLink[] {
  const out: FeaturedLink[] = [];
  const seen = new Set<string>();
  for (const kind of LINK_ORDER) {
    const href = featuredHref(event.links?.[kind]);
    if (!href || seen.has(href)) continue;
    seen.add(href);
    out.push({ kind, href });
  }
  return out;
}

/** Igual que `featuredLinks`, pero conserva dos botones que apuntan a la misma ficha. */
export function featuredActions(event: FeaturedEvent): FeaturedLink[] {
  const out: FeaturedLink[] = [];
  for (const kind of LINK_ORDER) {
    const href = featuredHref(event.links?.[kind]);
    if (!href) continue;
    out.push({ kind, href });
  }
  return out;
}

/** Host y ruta, sin esquema. Para el crédito visible. Vacío si la ficha no es https limpio. */
export function featuredSourceLabel(raw: string | undefined): string {
  const href = featuredHref(raw);
  if (!href) return "";
  const url = new URL(href);
  return `${url.host}${url.pathname.replace(/\/$/, "")}`;
}

export function featuredText(text: LangText | undefined, lang: AppLang): string {
  if (!text) return "";
  const value = text[lang]?.trim() || text.es.trim();
  return value;
}

/** Idioma a marcar cuando el texto no está en el idioma de la página. */
export function foreignLang(textLang: EventLang, uiLang: AppLang): EventLang | undefined {
  return textLang === uiLang ? undefined : textLang;
}

const WEEKDAY: Record<AppLang, readonly string[]> = {
  es: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  pt: [
    "domingo",
    "segunda-feira",
    "terça-feira",
    "quarta-feira",
    "quinta-feira",
    "sexta-feira",
    "sábado",
  ],
};

const MONTH: Record<AppLang, readonly string[]> = {
  es: [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
  ],
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  pt: [
    "janeiro",
    "fevereiro",
    "março",
    "abril",
    "maio",
    "junho",
    "julho",
    "agosto",
    "setembro",
    "outubro",
    "novembro",
    "dezembro",
  ],
};

/** Fecha y hora tal como están escritas en el ISO, con su zona. No usa el reloj del servidor ni Intl. */
export function formatFeaturedWhen(iso: string, lang: AppLang): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
  if (!match || !OFFSET.test(iso)) return "";
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return "";
  const weekday = WEEKDAY[lang][new Date(Date.UTC(year, month - 1, day)).getUTCDay()] ?? "";
  const monthName = MONTH[lang][month - 1] ?? "";
  const hm = `${match[4]}:${match[5]}`;
  if (lang === "en") return `${weekday} ${day} ${monthName} ${year}, ${hm}`;
  return `${weekday} ${day} de ${monthName} de ${year}, ${hm}`;
}

const WEEKDAY_SHORT: Record<AppLang, readonly string[]> = {
  es: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  pt: ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"],
};

const MONTH_SHORT: Record<AppLang, readonly string[]> = {
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
};

/** Una línea corta. La hora es la escrita en el ISO, no la del servidor. */
export function formatFeaturedCompact(iso: string, lang: AppLang): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
  if (!match || !OFFSET.test(iso)) return "";
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return "";
  const year = Number(match[1]);
  const weekday = WEEKDAY_SHORT[lang][new Date(Date.UTC(year, month - 1, day)).getUTCDay()] ?? "";
  const monthName = MONTH_SHORT[lang][month - 1] ?? "";
  return `${weekday} ${day} ${monthName} · ${match[4]}:${match[5]}`;
}

/**
 * El nombre accesible es la plantilla completa. Lo visible es el prefijo.
 * Lo que sigue, incluido `{title}`, queda para lectores de pantalla y tiene que
 * empezar por el texto visible (WCAG 2.5.3).
 */
export function featuredLinkSplit(
  full: string,
  visible: string,
): { lead: string; tail: string } | null {
  const [before = "", after = ""] = full.split("{title}");
  if (!before.startsWith(visible)) return null;
  return { lead: before.slice(visible.length), tail: after };
}
