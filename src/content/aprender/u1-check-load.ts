import type { AppLang } from "@/lib/locale";
import type { U1CheckQuestion } from "@/domain/u1-check";
import es from "./u1-check.es.json" with { type: "json" };
import pt from "./u1-check.pt.json" with { type: "json" };
import en from "./u1-check.en.json" with { type: "json" };

const PACKS = { es, pt, en };

export function u1CheckFor(lang: AppLang): U1CheckQuestion[] {
  return (PACKS[lang] ?? PACKS.es).questions as U1CheckQuestion[];
}
