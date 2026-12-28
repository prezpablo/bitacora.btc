import type { AlbumCard } from "@/content/aprender/load";
import { CONSTANCY_CARD_DAYS, type AprenderProgress } from "./aprender-progress";

const U1_SCENES = ["u1-s1-entre-personas", "u1-s2-tope-y-sats", "u1-s3-cadena-y-nodos", "u1-s4-que-no-es-bitacora"];
const U2_SCENES = ["u2-s1-que-es-billetera", "u2-s2-frase-respaldo", "u2-s3-donde-guardar", "u2-s4-plan-respaldo"];
const U3_SCENES = ["u3-s1-falso-soporte", "u3-s2-enlaces-falsos", "u3-s3-promesas-y-apuro", "u3-s4-si-diste-un-dato"];

function findingOf(progress: AprenderProgress, sceneId: string) {
  return progress.findings.find((f) => f.sceneId === sceneId);
}

function unitDone(progress: AprenderProgress, scenes: readonly string[]) {
  return scenes.every((id) => Boolean(findingOf(progress, id)));
}

export function milestoneReached(progress: AprenderProgress, card: AlbumCard): boolean {
  const { type, ref } = card.milestone;
  if (type === "unit-start" && ref === "u0") return progress.u0.done;
  if (type === "scene") return Boolean(findingOf(progress, ref));
  if (type === "scene-perfect") return Boolean(findingOf(progress, ref)?.perfect);
  if (type === "unit-check" && ref === "u1") return Boolean(progress.u1Check?.passed);
  if (type === "review-return") return progress.reviewsDone > 0;
  if (type === "unit" && ref === "u2") return unitDone(progress, U2_SCENES);
  if (type === "unit" && ref === "u3") return unitDone(progress, U3_SCENES);
  if (type === "constancy") return progress.constancyDays.length >= CONSTANCY_CARD_DAYS;
  return false;
}

export function reachedCardIds(progress: AprenderProgress, cards: readonly AlbumCard[]): string[] {
  return cards.filter((card) => milestoneReached(progress, card)).map((card) => card.id);
}

export function sceneUnlocked(progress: AprenderProgress, sceneId: string): boolean {
  if (!progress.onboarding.hashSeen || !progress.u0.done) return false;
  const order = [...U1_SCENES, ...U2_SCENES, ...U3_SCENES];
  const idx = order.indexOf(sceneId);
  if (idx <= 0) return true;
  return Boolean(findingOf(progress, order[idx - 1]!));
}

export function u1ScenesDone(progress: AprenderProgress): boolean {
  return unitDone(progress, U1_SCENES);
}

export { U1_SCENES, U2_SCENES, U3_SCENES };
