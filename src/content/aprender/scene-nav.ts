import type { AppLang } from "@/lib/locale";
import { allScenes, sceneById, unitsFor } from "./load";
import { modulesFor } from "./modules-load";
import { U1_SCENES, U2_SCENES, U3_SCENES } from "@/domain/aprender-milestones";

export const SCENE_ORDER = [...U1_SCENES, ...U2_SCENES, ...U3_SCENES];

export const DOOR_START: Record<"cuidar" | "dinero" | "dentro", string> = {
  cuidar: "u2-s1-que-es-billetera",
  dinero: "u1-s1-entre-personas",
  dentro: "u1-s3-cadena-y-nodos",
};

export function sceneTitle(lang: AppLang, sceneId: string): string {
  const unitScene = sceneById(lang, sceneId);
  if (unitScene) return unitScene.title;
  const modules = modulesFor(lang);
  const labScene =
    modules.modules.quantumExposureLab.scenes.find((scene) => scene.id === sceneId) ??
    modules.modules.lightningChannelLab.scenes.find((scene) => scene.id === sceneId);
  return labScene?.title ?? sceneId;
}

export function nextSceneId(sceneId: string): string | null {
  const idx = SCENE_ORDER.indexOf(sceneId);
  if (idx < 0 || idx === SCENE_ORDER.length - 1) return null;
  return SCENE_ORDER[idx + 1] ?? null;
}

export function unitNumberOf(sceneId: string): 1 | 2 | 3 | null {
  if (sceneId.startsWith("u1-")) return 1;
  if (sceneId.startsWith("u2-")) return 2;
  if (sceneId.startsWith("u3-")) return 3;
  return null;
}

export function isLastSceneOfUnit(sceneId: string): boolean {
  return (
    sceneId === U1_SCENES[U1_SCENES.length - 1] ||
    sceneId === U2_SCENES[U2_SCENES.length - 1] ||
    sceneId === U3_SCENES[U3_SCENES.length - 1]
  );
}

export function formatDay(isoDay: string, lang: AppLang): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDay);
  if (!match) return isoDay;
  const [, year, month, day] = match;
  if (lang === "en") return `${month}/${day}/${year}`;
  return `${day}/${month}/${year}`;
}

export function unitTitle(lang: AppLang, unitId: string): string {
  return unitsFor(lang).units.find((unit) => unit.id === unitId)?.title ?? unitId;
}

export function allSceneIds(lang: AppLang): string[] {
  return allScenes(lang).map((scene) => scene.id);
}
