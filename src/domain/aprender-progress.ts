import { z } from "zod";
import type { AppLang } from "@/lib/locale";

export const APRENDER_STORAGE_KEY = "bitacora-aprender-v1";
export const APRENDER_PROGRESS_EVENT = "bitacora-aprender-progress";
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
        currency: z.enum(["USD", "UYU", "ARS", "BRL", "MXN", "CLP", "COP"]).default("UYU"),
        questions: z.record(z.string().max(24), WalletQuestionSchema).default({}),
        onchainTried: z.array(z.string().max(24)).max(8).default([]),
        lightningTried: z.array(z.string().max(24)).max(8).default([]),
      })
      .strict()
      .default({
        currency: "UYU",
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
    certSalt: z
      .string()
      .regex(/^[0-9a-f]{64}$/)
      .optional(),
    stampedAt: day.optional(),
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
    phase2: Phase2ProgressSchema.optional(),
    lab: z
      .object({
        stops: z
          .object({
            "0": z.object({ done: z.boolean(), day: day }).strict().optional(),
            "1": z.object({ done: z.boolean(), day: day }).strict().optional(),
            "2": z.object({ done: z.boolean(), day: day }).strict().optional(),
            "3": z.object({ done: z.boolean(), day: day }).strict().optional(),
            "4": z.object({ done: z.boolean(), day: day }).strict().optional(),
          })
          .strict()
          .default({}),
      })
      .strict()
      .optional(),
    lecturas: z
      .object({
        conciencia: z.object({ read: z.boolean(), readAt: iso.nullable() }).strict().optional(),
        historia: z.object({ read: z.boolean(), readAt: iso.nullable() }).strict().optional(),
        minado: z.object({ read: z.boolean(), readAt: iso.nullable() }).strict().optional(),
        pulso: z.object({ read: z.boolean(), readAt: iso.nullable() }).strict().optional(),
        repaso: z.object({ read: z.boolean(), readAt: iso.nullable() }).strict().optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

export const PHASE2_QUANTUM_IDS = ["q-s1-exposicion", "q-s2-migracion"] as const;
export const PHASE2_LIGHTNING_IDS = ["ln-s1-canal", "ln-s2-liquidez", "ln-s3-ruteo"] as const;
export const PHASE2_QUESTION_IDS = ["ws-q1", "ws-q2"] as const;
export const LAB_STOP_IDS = ["0", "1", "2", "3", "4"] as const;
export type LabStopId = (typeof LAB_STOP_IDS)[number];

const LabStopSchema = z
  .object({
    done: z.boolean(),
    day: day,
  })
  .strict();

export const LabProgressSchema = z
  .object({
    stops: z
      .object({
        "0": LabStopSchema.optional(),
        "1": LabStopSchema.optional(),
        "2": LabStopSchema.optional(),
        "3": LabStopSchema.optional(),
        "4": LabStopSchema.optional(),
      })
      .strict()
      .default({}),
  })
  .strict()
  .optional()
  .default({ stops: {} });

export type Finding = z.infer<typeof FindingSchema>;
export type AlbumDownload = z.infer<typeof AlbumDownloadSchema>;
export type Phase2Progress = z.infer<typeof Phase2ProgressSchema>;
export type LabProgress = z.infer<typeof LabProgressSchema>;
export type AprenderProgress = z.infer<typeof AprenderProgressSchema>;

export function emptyPhase2(): Phase2Progress {
  return {
    quantum: {},
    lightning: {},
    wallet: { currency: "UYU", questions: {}, onchainTried: [], lightningTried: [] },
  };
}

export function emptyLab(): LabProgress {
  return { stops: {} };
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
    (progress.phase2?.wallet.lightningTried.length ?? 0) > 0 ||
    labUsed(progress.lab)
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

function pickAllowed<T>(
  record: Record<string, T> | undefined,
  allow: readonly string[],
  max: number,
): Record<string, T> {
  const out: Record<string, T> = {};
  if (!record) return out;
  for (const id of allow) {
    if (!(id in record)) continue;
    out[id] = record[id]!;
    if (Object.keys(out).length >= max) break;
  }
  return out;
}

export function sanitizePhase2(raw: unknown): Phase2Progress {
  const parsed = Phase2ProgressSchema.safeParse(raw);
  if (!parsed.success) return emptyPhase2();
  return {
    quantum: pickAllowed(parsed.data.quantum, PHASE2_QUANTUM_IDS, PHASE2_QUANTUM_IDS.length),
    lightning: pickAllowed(parsed.data.lightning, PHASE2_LIGHTNING_IDS, PHASE2_LIGHTNING_IDS.length),
    wallet: {
      currency: parsed.data.wallet.currency,
      questions: pickAllowed(parsed.data.wallet.questions, PHASE2_QUESTION_IDS, PHASE2_QUESTION_IDS.length),
      onchainTried: parsed.data.wallet.onchainTried.filter((id) =>
        ["oc-mvd", "oc-ba", "oc-med"].includes(id),
      ),
      lightningTried: parsed.data.wallet.lightningTried.filter((id) =>
        ["ln-cafe", "ln-libros", "ln-bogota", "ln-compra", "ln-sin-liquidez"].includes(id),
      ),
    },
  };
}

export function phase2Used(phase2: Phase2Progress | undefined): boolean {
  if (!phase2) return false;
  return (
    Object.keys(phase2.quantum).length > 0 ||
    Object.keys(phase2.lightning).length > 0 ||
    Object.keys(phase2.wallet.questions).length > 0 ||
    phase2.wallet.onchainTried.length > 0 ||
    phase2.wallet.lightningTried.length > 0 ||
    phase2.wallet.currency !== "UYU"
  );
}

export function sanitizeLab(raw: unknown): LabProgress {
  const parsed = LabProgressSchema.safeParse(raw);
  if (!parsed.success) return emptyLab();
  const stops: LabProgress["stops"] = {};
  for (const id of LAB_STOP_IDS) {
    const row = parsed.data.stops[id];
    if (!row?.done) continue;
    stops[id] = { done: true, day: row.day };
  }
  return { stops };
}

export function labUsed(lab: LabProgress | undefined): boolean {
  if (!lab) return false;
  return LAB_STOP_IDS.some((id) => Boolean(lab.stops[id]?.done));
}

export const LECTURA_IDS = ["conciencia", "historia", "minado", "pulso", "repaso"] as const;
export type LecturaProgressId = (typeof LECTURA_IDS)[number];

export function lecturaRead(progress: AprenderProgress, id: LecturaProgressId): boolean {
  return Boolean(progress.lecturas?.[id]?.read);
}

export function markLecturaRead(progress: AprenderProgress, id: LecturaProgressId, at = new Date().toISOString()): AprenderProgress {
  if (lecturaRead(progress, id)) return progress;
  return {
    ...progress,
    lecturas: {
      ...progress.lecturas,
      [id]: { read: true, readAt: at },
    },
  };
}

export function lecturasReadCount(progress: AprenderProgress): number {
  return LECTURA_IDS.filter((id) => lecturaRead(progress, id)).length;
}

export function labStopsDone(lab: LabProgress | undefined): number {
  if (!lab) return 0;
  return (["1", "2", "3", "4"] as const).filter((id) => lab.stops[id]?.done).length;
}

export function markLabStop(progress: AprenderProgress, stop: LabStopId, today = localDay()): AprenderProgress {
  const current = progress.lab ?? emptyLab();
  if (current.stops[stop]?.done) return progress;
  return {
    ...progress,
    lab: {
      stops: {
        ...current.stops,
        [stop]: { done: true, day: today },
      },
    },
  };
}

export function parseProgress(raw: unknown): AprenderProgress | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const record = { ...(raw as Record<string, unknown>) };
  const phase2Raw = record.phase2;
  const labRaw = record.lab;
  delete record.phase2;
  delete record.lab;
  const parsed = AprenderProgressSchema.safeParse(record);
  if (!parsed.success) return null;
  const next: AprenderProgress = { ...parsed.data };
  if (phase2Raw !== undefined) next.phase2 = sanitizePhase2(phase2Raw);
  if (labRaw !== undefined) {
    const lab = sanitizeLab(labRaw);
    if (labUsed(lab)) next.lab = lab;
  }
  return next;
}

export type StoredProgress =
  | { status: "missing"; progress: AprenderProgress }
  | { status: "ok"; progress: AprenderProgress }
  | { status: "unparseable"; progress: AprenderProgress };

export function readStoredProgress(store: StorageLike | null = browserStore()): StoredProgress {
  if (!store) return { status: "missing", progress: emptyProgress() };
  try {
    const raw = store.getItem(APRENDER_STORAGE_KEY);
    if (!raw) return { status: "missing", progress: emptyProgress() };
    const parsed = parseProgress(JSON.parse(raw));
    if (!parsed) return { status: "unparseable", progress: emptyProgress() };
    return { status: "ok", progress: parsed };
  } catch {
    return { status: "unparseable", progress: emptyProgress() };
  }
}

export function readProgress(store: StorageLike | null = browserStore()): AprenderProgress {
  return readStoredProgress(store).progress;
}

export function writeProgress(progress: AprenderProgress, store: StorageLike | null = browserStore()): boolean {
  if (!store) return false;
  const parsed = AprenderProgressSchema.safeParse({
    ...progress,
    phase2: progress.phase2 ? sanitizePhase2(progress.phase2) : undefined,
    lab: progress.lab ? sanitizeLab(progress.lab) : undefined,
  });
  if (!parsed.success) return false;
  const data = { ...parsed.data };
  if (!phase2Used(data.phase2)) delete data.phase2;
  if (!labUsed(data.lab)) delete data.lab;
  try {
    store.setItem(APRENDER_STORAGE_KEY, JSON.stringify(data));
    notifyProgressChanged();
    return true;
  } catch {
    return false;
  }
}

function notifyProgressChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(APRENDER_PROGRESS_EVENT));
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
  const parsed = parseProgress(raw);
  if (!parsed) return { ok: false, code: "schema", message: errors.schema };
  return { ok: true, progress: parsed };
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
