import assert from "node:assert/strict";
import { test } from "node:test";
import {
  APRENDER_IMPORT_MAX_BYTES,
  APRENDER_STORAGE_KEY,
  addDaysIso,
  emptyLab,
  emptyProgress,
  exportProgressJson,
  importProgressJson,
  labStopsDone,
  markLabStop,
  leitnerIntervalDays,
  nextLeitner,
  readProgress,
  readStoredProgress,
  recordConstancy,
  upsertFinding,
  writeProgress,
  type StorageLike,
} from "./aprender-progress.ts";
import { USER_DATA, USER_DATA_WIPED_EVENT, wipeAllLocalData, wipeExtras, wipeUserData } from "../lib/storage-consent.ts";

function memoryStore(init: Record<string, string> = {}): StorageLike & { data: Record<string, string> } {
  const data = { ...init };
  return {
    data,
    getItem: (k) => (k in data ? data[k]! : null),
    setItem: (k, v) => {
      data[k] = v;
    },
    removeItem: (k) => {
      delete data[k];
    },
  };
}

test("empty progress has no xp, level, streak or racha fields", () => {
  const raw = JSON.stringify(emptyProgress());
  assert.doesNotMatch(raw, /"xp"|"level"|"streak"|"racha"/);
});

test("zod accepts a valid export and round-trips through storage", () => {
  const store = memoryStore();
  const progress = emptyProgress();
  progress.onboarding.hashSeen = true;
  progress.onboarding.hashSeenAt = "2026-12-28T12:00:00.000Z";
  assert.equal(writeProgress(progress, store), true);
  const read = readProgress(store);
  assert.equal(read.onboarding.hashSeen, true);
  const again = importProgressJson(exportProgressJson(read), "es");
  assert.equal(again.ok, true);
});

test("import rejects malformed JSON, invalid schema and oversized files", () => {
  const badJson = importProgressJson("{nope", "es");
  assert.equal(badJson.ok, false);
  if (!badJson.ok) {
    assert.equal(badJson.code, "malformed");
    assert.match(badJson.message, /JSON/);
  }
  const badSchema = importProgressJson(JSON.stringify({ version: 1, xp: 9 }), "pt");
  assert.equal(badSchema.ok, false);
  if (!badSchema.ok) assert.equal(badSchema.code, "schema");
  const huge = "x".repeat(APRENDER_IMPORT_MAX_BYTES + 1);
  const over = importProgressJson(huge, "en", huge.length);
  assert.equal(over.ok, false);
  if (!over.ok) {
    assert.equal(over.code, "oversize");
    assert.match(over.message, /512/);
  }
});

test("Leitner intervals are 1/3/7/21 days", () => {
  assert.deepEqual([1, 2, 3, 4].map((box) => leitnerIntervalDays(box as 1 | 2 | 3 | 4)), [1, 3, 7, 21]);
  assert.deepEqual(nextLeitner(0, true, "sure"), { box: 3, days: 7 });
  assert.deepEqual(nextLeitner(0, true, "hunch"), { box: 2, days: 3 });
  assert.deepEqual(nextLeitner(0, false, "sure"), { box: 1, days: 1 });
  assert.deepEqual(nextLeitner(3, true, "sure"), { box: 4, days: 21 });
  const now = new Date("2026-12-28T12:00:00.000Z");
  const sealed = upsertFinding(emptyProgress(), {
    sceneId: "u1-s1-entre-personas",
    certainty: "sure",
    accuracy: true,
    perfect: true,
    now,
  });
  assert.equal(sealed.findings[0]?.leitnerBox, 3);
  assert.equal(sealed.findings[0]?.nextReviewAt, addDaysIso(now, 7));
});

test("constancyDays records distinct local dates without resetting", () => {
  assert.deepEqual(recordConstancy([], "2026-12-26"), ["2026-12-26"]);
  assert.deepEqual(recordConstancy(["2026-12-26"], "2026-12-26"), ["2026-12-26"]);
  assert.deepEqual(recordConstancy(["2026-12-26"], "2026-12-28"), ["2026-12-26", "2026-12-28"]);
});

test("USER_DATA is separate from EXTRA and wipe rules", () => {
  assert.deepEqual(USER_DATA, [APRENDER_STORAGE_KEY]);
  const mem = memoryStore({
    "bitacora-nick": "x",
    "bitacora-aprender-v1": "{}",
    "bitacora-repaso-counted": "1",
    "bitacora-storage": "ok",
  });
  const previous = globalThis.localStorage;
  const wiped: string[] = [];
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: mem,
      dispatchEvent: (event: Event) => {
        wiped.push(event.type);
        return true;
      },
    },
  });
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: mem });
  wipeExtras();
  assert.equal(mem.getItem("bitacora-nick"), null);
  assert.equal(mem.getItem("bitacora-aprender-v1"), "{}");
  assert.equal(mem.getItem("bitacora-repaso-counted"), "1");
  wipeUserData();
  assert.equal(mem.getItem("bitacora-aprender-v1"), null);
  assert.deepEqual(wiped, [USER_DATA_WIPED_EVENT]);
  mem.setItem("bitacora-nick", "y");
  mem.setItem("bitacora-aprender-v1", "{}");
  wipeAllLocalData();
  assert.equal(mem.getItem("bitacora-nick"), null);
  assert.equal(mem.getItem("bitacora-aprender-v1"), null);
  assert.equal(mem.getItem("bitacora-repaso-counted"), "1");
  assert.deepEqual(wiped, [USER_DATA_WIPED_EVENT, USER_DATA_WIPED_EVENT]);
  if (previous) Object.defineProperty(globalThis, "localStorage", { configurable: true, value: previous });
});

test("phase 1 exports without phase2 still import and gain defaults", () => {
  const legacy = emptyProgress();
  const raw = JSON.parse(exportProgressJson(legacy)) as Record<string, unknown>;
  delete raw.phase2;
  const imported = importProgressJson(JSON.stringify(raw), "es");
  assert.equal(imported.ok, true);
  if (!imported.ok) return;
  assert.equal(imported.progress.phase2, undefined);
  assert.equal(imported.progress.onboarding.hashSeen, false);
  const withMyth = {
    ...raw,
    myths: { "myth-01": { verdict: "mito", certainty: "sure", at: "2026-12-28T12:00:00.000Z" } },
  };
  const again = importProgressJson(JSON.stringify(withMyth), "pt");
  assert.equal(again.ok, true);
});

test("a real Phase 1 localStorage record stays without phase2 until a Phase 2 action", () => {
  const phase1 = emptyProgress();
  phase1.onboarding.hashSeen = true;
  phase1.onboarding.hashSeenAt = "2026-12-28T12:00:00.000Z";
  const raw = JSON.parse(JSON.stringify(phase1)) as Record<string, unknown>;
  delete raw.phase2;
  const store = memoryStore({ "bitacora-aprender-v1": JSON.stringify(raw) });
  const read = readProgress(store);
  assert.equal(read.onboarding.hashSeen, true);
  assert.equal(writeProgress(read, store), true);
  const saved = JSON.parse(store.getItem("bitacora-aprender-v1")!) as Record<string, unknown>;
  assert.equal("phase2" in saved, false);
});

test("corrupt phase2 falls back and keeps valid Phase 1 data", () => {
  const phase1 = emptyProgress();
  phase1.onboarding.hashSeen = true;
  phase1.onboarding.hashSeenAt = "2026-12-28T12:00:00.000Z";
  const raw = { ...JSON.parse(JSON.stringify(phase1)), phase2: { wallet: { currency: "XXX" }, extra: true } };
  const parsed = importProgressJson(JSON.stringify(raw), "es");
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.progress.onboarding.hashSeen, true);
  assert.equal(parsed.progress.phase2?.wallet.currency, "UYU");
});

test("an unparseable stored record is not overwritten on read", () => {
  const store = memoryStore({ "bitacora-aprender-v1": "{nope" });
  const stored = readStoredProgress(store);
  assert.equal(stored.status, "unparseable");
  assert.equal(store.getItem("bitacora-aprender-v1"), "{nope");
});

test("unknown phase2 ids are dropped and oversized records are capped", () => {
  const phase1 = emptyProgress();
  const raw = {
    ...JSON.parse(JSON.stringify(phase1)),
    phase2: {
      quantum: {
        "q-s1-exposicion": { choice: "a", certainty: "sure", accuracy: true, at: "2026-12-28T12:00:00.000Z" },
        "not-a-scene": { choice: "a", certainty: "sure", accuracy: true, at: "2026-12-28T12:00:00.000Z" },
      },
      lightning: {},
      wallet: { currency: "UYU", questions: {}, onchainTried: [], lightningTried: [] },
    },
  };
  const parsed = importProgressJson(JSON.stringify(raw), "en");
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.deepEqual(Object.keys(parsed.progress.phase2?.quantum ?? {}), ["q-s1-exposicion"]);
});

test("writeProgress keeps the same storage key and saved shape", () => {
  const store = memoryStore();
  const progress = emptyProgress();
  progress.u0 = { done: true, skipped: false, score: 4 };
  progress.lecturas = { historia: { read: true, readAt: "2026-12-30T12:00:00.000Z" } };
  assert.equal(writeProgress(progress, store), true);
  assert.equal(store.getItem("bitacora-aprender-v1") !== null, true);
  const saved = JSON.parse(store.getItem(APRENDER_STORAGE_KEY)!) as { u0: { done: boolean }; lecturas?: { historia?: { read: boolean } } };
  assert.equal(saved.u0.done, true);
  assert.equal(saved.lecturas?.historia?.read, true);
  const imported = importProgressJson(exportProgressJson(readProgress(store)), "es");
  assert.equal(imported.ok, true);
});

test("lab progress stores only stop ids, done flags and YYYY-MM-DD days", () => {
  const store = memoryStore();
  const marked = markLabStop(emptyProgress(), "1", "2026-12-30");
  assert.equal(writeProgress(marked, store), true);
  const saved = JSON.parse(store.getItem("bitacora-aprender-v1")!) as { lab?: { stops?: Record<string, unknown> } };
  assert.deepEqual(saved.lab, { stops: { "1": { done: true, day: "2026-12-30" } } });
  const raw = JSON.stringify(saved);
  assert.doesNotMatch(raw, /die|private|address|phrase|signature|choice/i);
  assert.equal(labStopsDone(readProgress(store).lab), 1);
});

test("unused lab is not written on mount and old exports without lab still import", () => {
  const store = memoryStore();
  const progress = emptyProgress();
  progress.onboarding.hashSeen = true;
  progress.onboarding.hashSeenAt = "2026-12-28T12:00:00.000Z";
  assert.equal(writeProgress(progress, store), true);
  const saved = JSON.parse(store.getItem("bitacora-aprender-v1")!) as Record<string, unknown>;
  assert.equal("lab" in saved, false);
  const imported = importProgressJson(exportProgressJson(progress), "es");
  assert.equal(imported.ok, true);
  if (!imported.ok) return;
  assert.equal(imported.progress.lab, undefined);
});

test("corrupt lab falls back and keeps Phase 1 and phase2 data", () => {
  const phase1 = emptyProgress();
  phase1.onboarding.hashSeen = true;
  phase1.onboarding.hashSeenAt = "2026-12-28T12:00:00.000Z";
  const raw = {
    ...JSON.parse(JSON.stringify(phase1)),
    phase2: {
      quantum: {},
      lightning: {},
      wallet: { currency: "ARS", questions: {}, onchainTried: [], lightningTried: [] },
    },
    lab: { stops: { "1": { done: true, day: "nope", die: 3 } }, extra: true },
  };
  const parsed = importProgressJson(JSON.stringify(raw), "es");
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.progress.onboarding.hashSeen, true);
  assert.equal(parsed.progress.phase2?.wallet.currency, "ARS");
  assert.equal(parsed.progress.lab, undefined);
});

test("export and import keep lab, and wipe clears the key", () => {
  const marked = markLabStop(markLabStop(emptyProgress(), "0", "2026-12-30"), "4", "2026-12-30");
  const exported = exportProgressJson(marked);
  assert.match(exported, /"lab"/);
  const imported = importProgressJson(exported, "pt");
  assert.equal(imported.ok, true);
  if (!imported.ok) return;
  assert.equal(imported.progress.lab?.stops["0"]?.day, "2026-12-30");
  assert.equal(imported.progress.lab?.stops["4"]?.done, true);
  const mem = memoryStore({ "bitacora-aprender-v1": exported });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { localStorage: mem, dispatchEvent: () => true },
  });
  wipeUserData();
  assert.equal(mem.getItem("bitacora-aprender-v1"), null);
  mem.setItem("bitacora-aprender-v1", exported);
  assert.equal(mem.getItem("bitacora-aprender-v1"), exported);
  wipeAllLocalData();
  assert.equal(mem.getItem("bitacora-aprender-v1"), null);
  assert.equal(emptyLab().stops["1"], undefined);
});

test("wipe leaves bitacora-aprender-v1 absent until a later write", () => {
  const mem = memoryStore({ "bitacora-aprender-v1": JSON.stringify(emptyProgress()) });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { localStorage: mem, dispatchEvent: () => true },
  });
  wipeUserData();
  assert.equal(mem.getItem("bitacora-aprender-v1"), null);
  assert.equal(readProgress(mem).onboarding.hashSeen, false);
  assert.equal(mem.getItem("bitacora-aprender-v1"), null);
});
