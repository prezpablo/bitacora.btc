import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CHUNK_RELOAD_KEY, isChunkMiss, reloadOnceForChunk } from "./chunk-reload.ts";

function memoryStore() {
  const data = new Map<string, string>();
  return {
    data,
    getItem(key: string) {
      return data.has(key) ? data.get(key)! : null;
    },
    setItem(key: string, value: string) {
      data.set(key, value);
    },
  };
}

test("chunk miss matches the stale-deploy messages and ignores other failures", () => {
  assert.equal(
    isChunkMiss(
      new Error("Failed to fetch dynamically imported module: /assets/react-globe.gl-abc.js"),
    ),
    true,
  );
  assert.equal(isChunkMiss("Importing a module script failed."), true);
  assert.equal(isChunkMiss(new Error("Loading chunk 42 failed.")), true);
  assert.equal(isChunkMiss(new Error("WebGL context lost")), false);
  assert.equal(isChunkMiss("globe"), false);
  assert.equal(isChunkMiss(null), false);
});

test("a chunk miss reloads once and the flag blocks a loop", () => {
  const store = memoryStore();
  const calls: string[] = [];
  assert.equal(
    reloadOnceForChunk(() => calls.push("reload"), store),
    true,
  );
  assert.equal(store.getItem(CHUNK_RELOAD_KEY), "1");
  assert.deepEqual(calls, ["reload"]);
  assert.equal(
    reloadOnceForChunk(() => calls.push("reload"), store),
    false,
  );
  assert.deepEqual(calls, ["reload"]);
});

test("private mode still reloads once when storage throws", () => {
  const calls: string[] = [];
  const broken = {
    getItem() {
      throw new Error("denied");
    },
    setItem() {
      throw new Error("denied");
    },
  };
  assert.equal(
    reloadOnceForChunk(() => calls.push("reload"), broken),
    true,
  );
  assert.deepEqual(calls, ["reload"]);
});

test("the globe catch reloads a chunk miss once and offers Recargar otherwise", () => {
  const globe = readFileSync(new URL("../components/map/world-globe.tsx", import.meta.url), "utf8");
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  const err = readFileSync(new URL("./error-component.tsx", import.meta.url), "utf8");
  const catchBlock = globe.slice(
    globe.indexOf(".catch("),
    globe.indexOf("return () => {", globe.indexOf(".catch(")),
  );
  assert.match(catchBlock, /isChunkMiss\(err\)/);
  assert.match(catchBlock, /reloadOnceForChunk\(\)/);
  assert.match(catchBlock, /setLoadErr/);
  const failAt = globe.indexOf('t("globeFail")');
  const hoverAt = globe.indexOf("{hover ?", failAt);
  const fail = globe.slice(failAt, hoverAt);
  assert.ok(fail.indexOf('t("globeSkip")') < fail.indexOf('t("errorRetry")'));
  assert.match(fail, /window\.location\.reload\(\)/);
  assert.match(err, /isChunkMiss\(error\)/);
  assert.match(err, /reloadOnceForChunk\(\)/);
  const helper = readFileSync(new URL("./chunk-reload.ts", import.meta.url), "utf8");
  assert.match(helper, /bitacora-chunk-reload/);
  const mobile = css.slice(css.indexOf("@media (width < 40rem)"));
  assert.match(mobile, /html:has\(#storage-banner\) \.globe-cta\.is-pinned/);
  assert.match(mobile, /\.globe-fit \.globe-slot\s*\{[^}]*min-height:\s*220px/);
  assert.match(mobile, /html:has\(#storage-banner\) \.globe-fit\s*\{[^}]*max-height:\s*none/);
});
