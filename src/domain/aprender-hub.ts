import { unitsFor } from "@/content/aprender/load";
import { labFor, labStopTitle } from "@/content/aprender/laboratorio-load";
import { U1_SCENES, U2_SCENES, U3_SCENES } from "@/domain/aprender-milestones";
import {
  labStopsDone,
  lecturaRead,
  lecturasReadCount,
  type AprenderProgress,
} from "@/domain/aprender-progress";
import { LECTURAS, type AprenderPlace } from "@/domain/aprender-nav";
import type { AppLang } from "@/lib/locale";
import { tCopy } from "@/content/aprender/copy";
import { COPY } from "@/lib/i18n";

export type HubStep = {
  key: string;
  label: string;
  done: boolean;
  place: AprenderPlace;
};

export type HubCardModel = {
  area: "cuaderno" | "lecturas" | "laboratorio";
  title: string;
  lead: string;
  meta: string;
  steps: HubStep[];
  done: number;
  total: number;
  started: boolean;
  continuePlace: AprenderPlace;
};

function unitDone(progress: AprenderProgress, scenes: readonly string[]) {
  return scenes.every((id) => progress.findings.some((finding) => finding.sceneId === id));
}

export function cuadernoSteps(lang: AppLang, progress: AprenderProgress): HubStep[] {
  const pack = unitsFor(lang);
  const done = [
    progress.onboarding.hashSeen,
    progress.u0.done,
    unitDone(progress, U1_SCENES) && Boolean(progress.u1Check?.passed),
    unitDone(progress, U2_SCENES),
    unitDone(progress, U3_SCENES),
  ];
  const titles = [
    tCopy(lang, "beforeStart"),
    pack.u0.title,
    pack.units[0]?.title,
    pack.units[1]?.title,
    pack.units[2]?.title,
  ];
  return titles.map((label, index) => ({
    key: index === 0 ? "antes" : `u${index - 1}`,
    label: label ?? `U${index - 1}`,
    done: Boolean(done[index]),
    place:
      index === 0
        ? { kind: "area", area: "cuaderno", antes: true }
        : { kind: "area", area: "cuaderno", paso: index as 1 | 2 | 3 | 4 },
  }));
}

export function lecturaSteps(lang: AppLang, progress: AprenderProgress): HubStep[] {
  return LECTURAS.map((row) => ({
    key: row.id,
    label: COPY[lang][row.labelKey],
    done: lecturaRead(progress, row.id),
    place: { kind: "area", area: "lecturas", paso: row.paso },
  }));
}

export function laboratorioSteps(lang: AppLang, progress: AprenderProgress): HubStep[] {
  const pack = labFor(lang);
  const stops: HubStep[] = [
    {
      key: "entrada",
      label: COPY[lang].aprenderEntradaLab,
      done: false,
      place: { kind: "area", area: "laboratorio" },
    },
    {
      key: "0",
      label: pack.warmup.title,
      done: Boolean(progress.lab?.stops["0"]?.done),
      place: { kind: "area", area: "laboratorio", paso: 0 },
    },
  ];
  for (const n of [1, 2, 3, 4] as const) {
    stops.push({
      key: String(n),
      label: labStopTitle(lang, n),
      done: Boolean(progress.lab?.stops[String(n) as "1" | "2" | "3" | "4"]?.done),
      place: { kind: "area", area: "laboratorio", paso: n },
    });
  }
  return stops;
}

function firstOpen(steps: HubStep[], fallback: AprenderPlace): AprenderPlace {
  return steps.find((step) => !step.done && step.key !== "entrada")?.place ?? fallback;
}

export function hubCards(lang: AppLang, progress: AprenderProgress): HubCardModel[] {
  const cuaderno = cuadernoSteps(lang, progress);
  const lecturas = lecturaSteps(lang, progress);
  const laboratorio = laboratorioSteps(lang, progress);
  const cuadernoDone = cuaderno.filter((step) => step.done).length;
  const lecturasDone = lecturasReadCount(progress);
  const labDone = labStopsDone(progress.lab);
  const lab = labFor(lang);
  return [
    {
      area: "cuaderno",
      title: COPY[lang].aprenderCuaderno,
      lead: COPY[lang].aprenderCuadernoLead,
      meta: COPY[lang].aprenderPasos.replace("{n}", "5"),
      steps: cuaderno,
      done: cuadernoDone,
      total: 5,
      started: cuadernoDone > 0 || progress.onboarding.hashSeen || progress.u0.done,
      continuePlace: firstOpen(cuaderno, { kind: "area", area: "cuaderno", antes: true }),
    },
    {
      area: "lecturas",
      title: COPY[lang].aprenderLecturas,
      lead: COPY[lang].learnLead,
      meta: COPY[lang].aprenderSecciones.replace("{n}", "5"),
      steps: lecturas,
      done: lecturasDone,
      total: 5,
      started: lecturasDone > 0,
      continuePlace: firstOpen(lecturas, { kind: "area", area: "lecturas", paso: 1 }),
    },
    {
      area: "laboratorio",
      title: COPY[lang].aprenderLaboratorio,
      lead: lab.path.mapLead,
      meta: COPY[lang].aprenderEntradaParadas.replace("{n}", "4"),
      steps: laboratorio,
      done: labDone,
      total: 4,
      started: labDone > 0 || Boolean(progress.lab?.stops["0"]?.done),
      continuePlace:
        labDone > 0 || progress.lab?.stops["0"]?.done
          ? firstOpen(
              laboratorio.filter((step) => step.key !== "entrada" && step.key !== "0"),
              { kind: "area", area: "laboratorio", paso: 1 },
            )
          : { kind: "area", area: "laboratorio" },
    },
  ];
}

export function progressLabel(lang: AppLang, done: number, total: number, started: boolean): string {
  if (!started || done === 0) return COPY[lang].aprenderSinEmpezar;
  return COPY[lang].aprenderDe.replace("{n}", String(done)).replace("{total}", String(total));
}
