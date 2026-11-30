/** Bandas de un ejemplo, no un punto de equilibrio real. */
export type MineLightTone = "room" | "thin" | "eats";

export function mineLightTone(cents: number): MineLightTone {
  const n = Math.round(cents);
  if (n <= 6) return "room";
  if (n <= 9) return "thin";
  return "eats";
}

export type MineTheme = "how" | "power" | "care";

/** Un paso cada 8 segundos. El botón Pausar lo corta. */
export const MINE_STEP_MS = 8000;

/** Borde del paso activo. Sobre blanco da más de 3:1 (WCAG 1.4.11). */
export const MINE_ACTIVE_BORDER = "#9a5600";
export const MINE_ACTIVE_SURFACE = "#ffffff";

/** Borde del casillero sin marcar. #c8c8c8 sobre blanco queda en 1,67:1. */
export const MINE_CHECK_BORDER = "#5c6370";
export const MINE_CHECK_SURFACE = "#ffffff";

export function mineStepsVisible(theme: MineTheme): boolean {
  return theme === "how";
}

/** Solo avanza en Cómo funciona, y solo si nadie pulsó Pausa. */
export function mineAutoplay(theme: MineTheme, paused: boolean): boolean {
  return theme === "how" && !paused;
}

/** Con menos movimiento, arranca en pausa. No hay avance solo. */
export function minePauseOnReduce(reduceMotion: boolean): boolean {
  return reduceMotion;
}

function channel(hex: string, shift: number): number {
  const s = ((Number.parseInt(hex.slice(1), 16) >> shift) & 255) / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  return 0.2126 * channel(hex, 16) + 0.7152 * channel(hex, 8) + 0.0722 * channel(hex, 0);
}

/** Relación WCAG entre dos colores #rrggbb. */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export type SubsidyMark = "past" | "now" | "next";

export type SubsidyEra = {
  btc: number;
  height: number;
  year: string;
  mark: SubsidyMark;
};

/** Subsidio del bloque por era. El año de la próxima es aproximado. */
export const SUBSIDY_ERAS: readonly SubsidyEra[] = [
  { btc: 50, height: 0, year: "2009", mark: "past" },
  { btc: 25, height: 210_000, year: "2012", mark: "past" },
  { btc: 12.5, height: 420_000, year: "2016", mark: "past" },
  { btc: 6.25, height: 630_000, year: "2020", mark: "past" },
  { btc: 3.125, height: 840_000, year: "2024", mark: "now" },
  { btc: 1.5625, height: 1_050_000, year: "~2028", mark: "next" },
];

export function formatMineBtc(btc: number, lang: string): string {
  const text = String(btc);
  return lang === "en" ? text : text.replace(".", ",");
}

export function formatMineHeight(height: number, lang: string): string {
  const sep = lang === "en" ? "," : ".";
  return String(height).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}
