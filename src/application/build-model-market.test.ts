import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildModelMarket } from "./build-model-market.ts";

test("buildModelMarket is deterministic and does not stamp the clock", () => {
  const a = buildModelMarket("1w", "1w");
  const b = buildModelMarket("1w", "1w");
  assert.equal(a.asOf, 0);
  assert.equal(b.asOf, 0);
  assert.equal(a.price, b.price);
  assert.equal(a.candles.length, b.candles.length);
  assert.equal(a.candles[0]?.t, b.candles[0]?.t);
  assert.equal(a.candles.at(-1)?.close, b.candles.at(-1)?.close);
  assert.equal(a.source, "modelo");

  const assemble = readFileSync(new URL("./assemble-market.ts", import.meta.url), "utf8");
  assert.doesNotMatch(assemble, /Date\.now\s*\(/);
  assert.doesNotMatch(assemble, /new Date\s*\(\s*\)/);

  const desk = [
    "../components/dashboard/use-desk-fetch.ts",
    "../components/dashboard/use-desk-market.ts",
    "../components/dashboard/desk-mercado.tsx",
  ]
    .map((rel) => readFileSync(new URL(rel, import.meta.url), "utf8"))
    .join("\n");
  assert.match(desk, /clockReady/);
  assert.match(desk, /payloadAsOf/);
  assert.doesNotMatch(desk, /asOf:\s*Date\.now\s*\(/);
});
