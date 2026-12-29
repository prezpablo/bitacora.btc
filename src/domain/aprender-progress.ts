import { z } from "zod";
import type { AppLang } from "@/lib/locale";

export const APRENDER_STORAGE_KEY = "bitacora-aprender-v1";
export const APRENDER_IMPORT_MAX_BYTES = 512 * 1024;
export const LEITNER_DAYS = [1, 3, 7, 21] as const;
export const CONSTANCY_CARD_DAYS = 3;

export type Certainty = "sure" | "hunch" | "try";
export type LearnMode = "step" | "calm";
export type DoorId = "cuidar" | "dinero" | "dentro";
export type LeitnerBox = 1 | 2 | 3 | 4;
export type WalletCurrency = "USD" | "UYU" | "ARS" | "BRL" | "MXN" | "CLP" | "COP";

const iso = z.string().min(10).max(40);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const FindingSchema = z
  .object({
    sceneId: z.string().min(1).max(80),
    sealedAt: iso,
    certainty: z.enum(["sure", "hunch", "try"]),
    accuracy: z.boolean(),
    perfect: z.boolean(),
    leitnerBox: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    nextReviewAt: iso,
  })
  .strict();

export const AlbumDownloadSchema = z
  .object({
    cardId: z.string().min(1).max(8),
    filename: z.string().min(1).max(80),
    hash: z.string().regex(/^[0-9a-f]{64}$/),
    generatedAt: iso,
    nonce: z.string().regex(/^[0-9a-f]{8}$/).nullable(),
    nickname: z.string().max(24).nullable(),
    kind: z.enum(["jpg", "png"]),
  })
  .strict();

const LabSealSchema = z
  .object({
    choice: z.string().min(1).max(8),
    certainty: z.enum(["sure", "hunch", "try"]),
    accuracy: z.boolean(),
    at: iso,
  })
  .strict();

const WalletQuestionSchema = z
  .object({
    choice: z.number().int().min(0).max(2),
    correct: z.boolean(),
    at: iso,
  })
  .strict();

export const Phase2ProgressSchema = z
  .object({
    quantum: z.record(z.string().max(40), LabSealSchema).default({}),
    lightning: z.record(z.string().max(40), LabSealSchema).default({}),
    wallet: z
      .object({
        currency: z.enum(["USD", "UYU", "ARS", "BRL", "MXN", "CLP", "COP"]).default("USD"),
        questions: z.record(z.string().max(24), WalletQuestionSchema).default({}),
        onchainTried: z.array(z.string().max(24)).max(8).default([]),
        lightningTried: z.array(z.string().max(24)).max(8).default([]),
      })
      .strict()
      .default({
        currency: "USD",
        questions: {},
        onchainTried: [],
        lightningTried: [],
      }),
  })
  .strict();

export const AprenderProgressSchema = z
  .object({
    version: z.literal(1),
    onboarding: z
      .object({
        hashSeen: z.boolean(),
        hashSeenAt: iso.nullable(),
      })
      .strict(),
    mode: z.enum(["step", "calm"]),
    preferredDoor: z.enum(["cuidar", "dinero", "dentro"]).nullable(),
    u0: z
      .object({
        done: z.boolean(),
        skipped: z.boolean(),
        score: z.number().int().min(0).max(6).nullable(),
      })
      .strict(),
    findings: z.array(FindingSchema).max(64),
    constancyDays: z.array(day).max(400),
    album21: z
      .object({
        reached: z.array(z.string().min(1).max(8)).max(21),
        sealed: z.array(z.string().min(1).max(8)).max(21),
        downloads: z.array(AlbumDownloadSchema).max(84),
        finale: z.object({ nick: z.string().max(24) }).strict(),
        otsRequested: z.boolean(),
      })
      .strict(),
    reviewsDone: z.number().int().min(0).max(10_000),
    u1Check: z
      .object({
        passed: z.boolean(),
        score: z.number().int().min(0).max(5),
      })
      .strict()
      .nullable(),
    myths: z
      .record(
        z.string().max(24),
        z
          .object({
            verdict: z.enum(["mito", "verdad", "depende"]),
            certainty: z.enum(["sure", "hunch", "try"]),
            at: iso,
          })
          .strict(),
      )
      .optional()
      .default({}),
    phase2: Phase2ProgressSchema.optional().default({
      quantum: {},
      lightning: {},
      wallet: { currency: "USD", questions: {}, onchainTried: [], lightningTried: [] },
    }),
  })
  .strict();

export type Finding = z.infer<typeof FindingSchema>;
export type AlbumDownload = z.infer<typeof AlbumDownloadSchema>;
export type Phase2Progress = z.infer<typeof Phase2ProgressSchema>;
export type AprenderProgress = z.infer<typeof AprenderProgressSchema>;

export function emptyPhase2(): Phase2Progress {
  return {
    quantum: {},
    lightning: {},
    wallet: { currency: "USD", questions: {}, onchainTried: [], lightningTried: [] },
  };
}

export type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export type ImportErrorCode = "malformed" | "schema" | "oversize" | "empty";

export const IMPORT_ERRORS: Record<AppLang, Record<ImportErrorCode, string>> = {
  es: {
    malformed: "El archivo no es JSON válido. Revisá que sea el respaldo exportado desde este cuaderno.",
    schema: "El archivo no tiene el formato del progreso de Aprender. No se importó nada.",
    oversize: "El archivo supera 512 KB. Elegí el JSON exportado desde este cuaderno, no otro archivo.",
    empty: "No hay un archivo para importar.",
  },
  pt: {
    malformed: "O arquivo não é um JSON válido. Confira se é o backup exportado deste caderno.",
    schema: "O arquivo não tem o formato do progresso de Aprender. Nada foi importado.",
    oversize: "O arquivo passa de 512 KB. Escolha o JSON exportado deste caderno, não outro arquivo.",
    empty: "Não há um arquivo para importar.",
  },
  en: {
    malformed: "The file is not valid JSON. Check that it is the backup exported from this notebook.",
    schema: "The file is not Aprender progress. Nothing was imported.",
    oversize: "The file is larger than 512 KB. Choose the JSON exported from this notebook, not another file.",
    empty: "There is no file to import.",
  },
};

export function emptyProgress(): AprenderProgress {
  return {
    version: 1,
    onboarding: { hashSeen: false, hashSeenAt: null },
    mode: "step",
    preferredDoor: null,
    u0: { done: false, skipped: false, score: null },
    findings: [],
    constancyDays: [],
    album21: {
      reached: [],
      sealed: [],
      downloads: [],
      finale: { nick: "" },
      otsRequested: false,
    },
    reviewsDone: 0,
    u1Check: null,
    myths: {},
    phase2: emptyPhase2(),
  };
}

export function localDay(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysIso(from: Date, days: number): string {
  const next = new Date(from.getTime());
  next.setDate(next.getDate() + days);
  return next.toISOString();
}

export function leitnerIntervalDays(box: LeitnerBox): (typeof LEITNER_DAYS)[number] {
  return LEITNER_DAYS[box - 1] ?? 1;
}

/** First seal uses the calibration map; later reviews walk Leitner 1 → 3 → 7 → 21. */
export function nextLeitner(
  currentBox: LeitnerBox | 0,
  correct: boolean,
  certainty: Certainty,
): { box: LeitnerBox; days: number } {
  if (!correct) return { box: 1, days: 1 };
  if (currentBox === 0) {
    if (certainty === "sure") return { box: 3, days: 7 };
    return { box: 2, days: 3 };
  }
  const box = Math.min(4, currentBox + 1) as LeitnerBox;
  return { box, days: leitnerIntervalDays(box) };
}

export function calibrationKey(correct: boolean, certainty: Certainty): "sure_ok" | "doubt_ok" | "sure_fail" | "doubt_fail" {
  if (correct && certainty === "sure") return "sure_ok";
  if (correct) return "doubt_ok";
  if (certainty === "sure") return "sure_fail";
  return "doubt_fail";
}

export function recordConstancy(days: readonly string[], today: string): string[] {
  if (days.includes(today)) return [...days];
  return [...days, today].sort();
}

export function dueFindings(progress: AprenderProgress, now = new Date()): Finding[] {
  const t = now.getTime();
  return progress.findings.filter((f) => Date.parse(f.nextReviewAt) <= t);
}

export function hasExistingProgress(progress: AprenderProgress): boolean {
  return (
    progress.onboarding.hashSeen ||
    progress.u0.done ||
    progress.findings.length > 0 ||
    progress.album21.sealed.length > 0 ||
    progress.constancyDays.length > 0 ||
    progress.reviewsDone > 0 ||
    Boolean(progress.preferredDoor) ||
    Object.keys(progress.phase2?.quantum ?? {}).length > 0 ||
    Object.keys(progress.phase2?.lightning ?? {}).length > 0 ||
    Object.keys(progress.phase2?.wallet.questions ?? {}).length > 0 ||
    (progress.phase2?.wallet.onchainTried.length ?? 0) > 0 ||
    (progress.phase2?.wallet.lightningTried.length ?? 0) > 0
  );
}

function browserStore(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function parseProgress(raw: unknown): AprenderProgress | null {
  const parsed = AprenderProgressSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export function readProgress(store: StorageLike | null = browserStore()): AprenderProgress {
  if (!store) return emptyProgress();
  try {
    const raw = store.getItem(APRENDER_STORAGE_KEY);
    if (!raw) return emptyProgress();
    const parsed = parseProgress(JSON.parse(raw));
    return parsed ?? emptyProgress();
  } catch {
    return emptyProgress();
  }
}

export function writeProgress(progress: AprenderProgress, store: StorageLike | null = browserStore()): boolean {
  if (!store) return false;
  const parsed = AprenderProgressSchema.safeParse(progress);
  if (!parsed.success) return false;
  try {
    store.setItem(APRENDER_STORAGE_KEY, JSON.stringify(parsed.data));
    return true;
  } catch {
    return false;
  }
}

export function wipeProgress(store: StorageLike | null = browserStore()) {
  if (!store) return;
  try {
    store.removeItem(APRENDER_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export function exportProgressJson(progress: AprenderProgress): string {
  return `${JSON.stringify(progress, null, 2)}\n`;
}

export type ImportResult =
  | { ok: true; progress: AprenderProgress }
  | { ok: false; code: ImportErrorCode; message: string };

export function importProgressJson(
  text: string,
  lang: AppLang,
  byteLength = new TextEncoder().encode(text).length,
): ImportResult {
  const errors = IMPORT_ERRORS[lang] ?? IMPORT_ERRORS.es;
  if (!text.trim()) return { ok: false, code: "empty", message: errors.empty };
  if (byteLength > APRENDER_IMPORT_MAX_BYTES) return { ok: false, code: "oversize", message: errors.oversize };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, code: "malformed", message: errors.malformed };
  }
  const parsed = AprenderProgressSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: "schema", message: errors.schema };
  return { ok: true, progress: parsed.data };
}

export function touchVisit(progress: AprenderProgress, now = new Date()): AprenderProgress {
  return { ...progress, constancyDays: recordConstancy(progress.constancyDays, localDay(now)) };
}

export function upsertFinding(
  progress: AprenderProgress,
  input: {
    sceneId: string;
    certainty: Certainty;
    accuracy: boolean;
    perfect: boolean;
    now?: Date;
  },
): AprenderProgress {
  const now = input.now ?? new Date();
  const prev = progress.findings.find((f) => f.sceneId === input.sceneId);
  const next = nextLeitner(prev?.leitnerBox ?? 0, input.accuracy, input.certainty);
  const finding: Finding = {
    sceneId: input.sceneId,
    sealedAt: now.toISOString(),
    certainty: input.certainty,
    accuracy: input.accuracy,
    perfect: input.perfect,
    leitnerBox: next.box,
    nextReviewAt: addDaysIso(now, next.days),
  };
  const findings = [...progress.findings.filter((f) => f.sceneId !== input.sceneId), finding];
  return { ...progress, findings };
}

export function markReviewDone(progress: AprenderProgress, sceneId: string, correct: boolean, certainty: Certainty, now = new Date()): AprenderProgress {
  const prev = progress.findings.find((f) => f.sceneId === sceneId);
  const next = nextLeitner(prev?.leitnerBox ?? 1, correct, certainty);
  const findings = progress.findings.map((f) =>
    f.sceneId === sceneId
      ? {
          ...f,
          certainty,
          accuracy: correct,
          leitnerBox: next.box,
          nextReviewAt: addDaysIso(now, next.days),
        }
      : f,
  );
  return { ...progress, findings, reviewsDone: progress.reviewsDone + 1 };
}
