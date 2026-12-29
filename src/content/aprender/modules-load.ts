import type { AppLang } from "@/lib/locale";
import modulesEs from "./modulos-nuevos-v2.es.json";
import modulesPt from "./modulos-nuevos-v2.pt.json";
import modulesEn from "./modulos-nuevos-v2.en.json";

export type ModulesPack = typeof modulesEs;
export type LabScene = ModulesPack["modules"]["quantumExposureLab"]["scenes"][number];
export type WalletSimPack = ModulesPack["modules"]["walletSim"];

const MODULES = { es: modulesEs, pt: modulesPt, en: modulesEn };

export function modulesFor(lang: AppLang): ModulesPack {
  return (MODULES[lang] ?? MODULES.es) as ModulesPack;
}
