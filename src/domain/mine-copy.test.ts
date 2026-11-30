import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const src = readFileSync(new URL("../lib/i18n.ts", import.meta.url), "utf8");
const es = src.slice(src.indexOf("const es = {"), src.indexOf("const en:"));
const en = src.slice(src.indexOf("const en:"), src.indexOf("const pt:"));
const pt = src.slice(src.indexOf("const pt:"), src.indexOf("export const COPY"));

function keys(block: string) {
  return [...block.matchAll(/^\s*(mine\w+):/gm)].map((m) => m[1]);
}

function value(block: string, key: string) {
  const hit = block.match(new RegExp(`${key}: "([^"]*)"`));
  assert.ok(hit, key);
  return hit[1];
}

test("mine copy has the same keys in es, pt and en", () => {
  const esKeys = keys(es);
  assert.deepEqual(keys(en), esKeys);
  assert.deepEqual(keys(pt), esKeys);
  for (const key of [
    "minePrize",
    "minePause",
    "minePlay",
    "mineNow",
    "mineCareLead",
    "mineGlossTitle",
    "mineChartCap",
    "mineGBlock",
    "mineGNode",
    "mineGHash",
    "mineGNonce",
    "mineGDiff",
    "mineGHalving",
    "mineGFee",
    "mineGPool",
    "mineGMempool",
  ]) {
    assert.ok(esKeys.includes(key), key);
    assert.ok(esKeys.includes(`${key}Def`) || !key.startsWith("mineG") || key === "mineGlossTitle", key);
  }
});

test("mining title says what it is, and the opening does not repeat the slogan", () => {
  assert.match(value(es, "mineTitle"), /anotar los pagos/);
  assert.doesNotMatch(value(es, "mineTitle") + value(es, "mineLead"), /imprim/);
  assert.doesNotMatch(value(en, "mineTitle") + value(en, "mineLead"), /printer|print cash|print bills/);
  assert.doesNotMatch(value(pt, "mineTitle") + value(pt, "mineLead"), /imprim/);
});

test("mining prose keeps the essential facts and leaves block heights to the chart", () => {
  for (const block of [es, en, pt]) {
    const prose = ["minePrize", "mineBody4", "mineRoom", "mineGHalvingDef"].map((key) => value(block, key)).join(" ");
    assert.match(prose, /2028/);
    assert.match(prose, /pool/i);
    assert.doesNotMatch(prose, /840|210\.000|210,000|1\.050\.000|1,050,000|UTE|ANDE/);
  }
  assert.match(value(es, "minePrize"), /3,125 BTC/);
  assert.match(value(pt, "minePrize"), /3,125 BTC/);
  assert.match(value(en, "minePrize"), /3\.125 BTC/);
  assert.match(value(es, "minePrize"), /comision/);
  assert.match(value(es, "mineRoom"), /costó plata/);
  assert.match(value(en, "mineRoom"), /cost money/);
  assert.match(value(pt, "mineRoom"), /custou dinheiro/);
  assert.match(value(es, "mineStep1") + value(es, "mineStep2") + value(es, "mineStep3") + value(es, "mineStep4"), /EsperanArmaPruebaRevisan/);
});

test("removed machine carousel keys stay unused", () => {
  assert.doesNotMatch(src, /mineMachines|mineCard1|mineTalk|mineOnTry/);
});
