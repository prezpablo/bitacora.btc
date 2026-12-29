import type { AppLang } from "@/lib/locale";
import unitsEs from "./units-u0-u3.es.json";
import unitsPt from "./units-u0-u3.pt.json";
import unitsEn from "./units-u0-u3.en.json";
import album from "./album-cards-01-16.json";
import mythsEs from "./myths-deck.es.json";
import mythsPt from "./myths-deck.pt.json";
import mythsEn from "./myths-deck.en.json";
import modulesEs from "./modulos-nuevos-v2.es.json";
import modulesPt from "./modulos-nuevos-v2.pt.json";
import modulesEn from "./modulos-nuevos-v2.en.json";

export type UnitsPack = typeof unitsEs;
export type AlbumPack = typeof album;
export type MythsPack = typeof mythsEs;
export type ModulesPack = typeof modulesEs;
export type Scene = {
  id: string;
  title: string;
  minutes: number;
  mechanic: string;
  objective: string;
  albumMilestone: string | null;
  perfectMilestone?: string;
  calmIntro: string;
  stepPrompt: string;
  certaintyPrompt: string;
  summaryWhy: string;
  interactive:
    | { type: "decision_clues"; items: { id: string; text: string; isTarget: boolean; why: string }[] }
    | {
        type: "workbench_options";
        options: { id: string; label: string; effect: string; isCorrect: boolean; why: string }[];
      };
};
export type AlbumCard = AlbumPack["cards"][number];
export type LabScene = ModulesPack["modules"]["quantumExposureLab"]["scenes"][number];
export type WalletSimPack = ModulesPack["modules"]["walletSim"];

const UNITS = { es: unitsEs, pt: unitsPt, en: unitsEn };
const MYTHS = { es: mythsEs, pt: mythsPt, en: mythsEn };
const MODULES = { es: modulesEs, pt: modulesPt, en: modulesEn };

export function unitsFor(lang: AppLang): UnitsPack {
  return (UNITS[lang] ?? UNITS.es) as UnitsPack;
}

export function mythsFor(lang: AppLang): MythsPack {
  return (MYTHS[lang] ?? MYTHS.es) as MythsPack;
}

export function modulesFor(lang: AppLang): ModulesPack {
  return (MODULES[lang] ?? MODULES.es) as ModulesPack;
}

export function albumPack(): AlbumPack {
  return album;
}

export function allScenes(lang: AppLang): Scene[] {
  return unitsFor(lang).units.flatMap((unit) => unit.scenes as Scene[]);
}

export function sceneById(lang: AppLang, id: string): Scene | undefined {
  return allScenes(lang).find((scene) => scene.id === id);
}

export const PHASE2_SLOTS = [
  { order: 17, image: "/repaso/v/17.jpg" },
  { order: 18, image: "/repaso/v/18.jpg" },
  { order: 19, image: "/repaso/v/19.jpg" },
  { order: 20, image: "/repaso/v/20.jpg" },
  { order: 21, image: "/repaso/v/21.jpg" },
] as const;
