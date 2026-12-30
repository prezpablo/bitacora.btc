import { U1_SCENES, U2_SCENES, U3_SCENES, u1ScenesDone } from "./aprender-milestones.ts";
import type { AprenderProgress } from "./aprender-progress.ts";

function unitDone(progress: AprenderProgress, scenes: readonly string[]) {
  return scenes.every((id) => progress.findings.some((finding) => finding.sceneId === id));
}

/** Cuaderno units U0–U3, including the U1 check. */
export function cuadernoComplete(progress: AprenderProgress): boolean {
  return (
    progress.u0.done &&
    u1ScenesDone(progress) &&
    Boolean(progress.u1Check?.passed) &&
    unitDone(progress, U2_SCENES) &&
    unitDone(progress, U3_SCENES)
  );
}

export { U1_SCENES, U2_SCENES, U3_SCENES };
