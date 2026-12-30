import type { AppLang } from "@/lib/locale";
import labEs from "./laboratorio.es.json";
import labPt from "./laboratorio.pt.json";
import labEn from "./laboratorio.en.json";

export type LabPack = typeof labEs;
export type LabStopId = 0 | 1 | 2 | 3 | 4;

const LABS = { es: labEs, pt: labPt, en: labEn };

export function labFor(lang: AppLang): LabPack {
  return (LABS[lang] ?? LABS.es) as LabPack;
}

export function labFill(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  let out = template;
  for (const [key, value] of Object.entries(vars)) out = out.replaceAll(`{${key}}`, String(value));
  return out;
}

export function labStopTitle(lang: AppLang, n: 1 | 2 | 3 | 4): string {
  const pack = labFor(lang);
  if (n === 1) return pack.stop1.title;
  if (n === 2) return pack.stop2.title;
  if (n === 3) return pack.stop3.title;
  return pack.stop4.title;
}
