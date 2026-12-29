import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  APRENDER_STORAGE_KEY,
  emptyProgress,
  readProgress,
  writeProgress,
  type StorageLike,
} from "../domain/aprender-progress.ts";
import { LEGAL } from "../domain/legal-config.ts";
import { extrasAllowed, storageChoice, STORAGE_NOTICE_VERSION } from "./storage-consent.ts";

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

function withStore(mem: StorageLike, run: () => void) {
  const previousWindow = globalThis.window;
  const previousStorage = globalThis.localStorage;
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { localStorage: mem },
  });
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: mem });
  try {
    run();
  } finally {
    Object.defineProperty(globalThis, "window", { configurable: true, value: previousWindow });
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: previousStorage });
  }
}

test("a stored ok or min choice survives the legal consent version", () => {
  assert.equal(LEGAL.consentVersion, "2.19");
  assert.equal(STORAGE_NOTICE_VERSION, "1");
  const banner = readFileSync(new URL("../components/storage-banner.tsx", import.meta.url), "utf8");
  const consent = readFileSync(new URL("./storage-consent.ts", import.meta.url), "utf8");
  assert.doesNotMatch(banner, /consentVersion|CONSENT_VERSION|legal-config/);
  assert.doesNotMatch(consent, /consentVersion|CONSENT_VERSION|legal-config/);
  assert.match(banner, /storageChoice\(\) !== "unset"/);

  for (const choice of ["ok", "min"] as const) {
    const progress = { ...emptyProgress(), reviewsDone: 3 };
    const mem = memoryStore({
      "bitacora-storage": choice,
      [APRENDER_STORAGE_KEY]: JSON.stringify(progress),
    });
    withStore(mem, () => {
      assert.equal(storageChoice(), choice);
      assert.equal(extrasAllowed(), choice === "ok");
      assert.equal(readProgress(mem).reviewsDone, 3);
      assert.equal(mem.getItem("bitacora-storage"), choice);
    });
  }
});

test("Aprender progress stays readable after a cache choice", () => {
  const mem = memoryStore({ "bitacora-storage": "ok" });
  const progress = { ...emptyProgress(), reviewsDone: 2 };
  assert.equal(writeProgress(progress, mem), true);
  withStore(mem, () => {
    assert.equal(storageChoice(), "ok");
    assert.equal(readProgress(mem).reviewsDone, 2);
  });
});
