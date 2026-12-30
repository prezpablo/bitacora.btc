import assert from "node:assert/strict";
import { test } from "node:test";
import {
  currencyById,
  formatBtc,
  formatEquivalent,
  formatLocal,
  formatSats,
  satsToBtc,
  satsToLocal,
  type FxCurrency,
} from "./aprender-fx.ts";

const USD: FxCurrency = {
  id: "USD",
  code: "USD",
  symbol: "US$",
  illustrativePerBtc: 50_000,
  label: "USD",
};
const UYU: FxCurrency = {
  id: "UYU",
  code: "UYU",
  symbol: "$U",
  illustrativePerBtc: 2_000_000,
  label: "UYU",
};
const ARS: FxCurrency = {
  id: "ARS",
  code: "ARS",
  symbol: "AR$",
  illustrativePerBtc: 80_000_000,
  label: "ARS",
};

test("sats convert to 8-decimal bitcoin and illustrative local amounts", () => {
  assert.equal(satsToBtc(250_000), 0.0025);
  assert.equal(satsToBtc(80_000), 0.0008);
  assert.equal(satsToLocal(250_000, 50_000), 125);
  assert.equal(satsToLocal(250_000, 2_000_000), 5_000);
  assert.equal(satsToLocal(1_000, 2_000_000), 20);
  assert.equal(satsToLocal(2, 50_000), 0.001);
  assert.equal(satsToLocal(80_000, 80_000_000), 64_000);
});

test("number formatting follows es, pt and en locales", () => {
  assert.equal(formatSats(250_000, "es"), "250.000");
  assert.equal(formatSats(250_000, "pt"), "250.000");
  assert.equal(formatSats(250_000, "en"), "250,000");
  assert.equal(formatBtc(250_000, "es"), "0,00250000");
  assert.equal(formatBtc(250_000, "en"), "0.00250000");
  assert.equal(formatLocal(250_000, USD, "es"), "US$ 125");
  assert.equal(formatLocal(1_000, UYU, "es"), "$U 20");
  assert.equal(formatLocal(250_000, UYU, "es"), "$U 5.000");
  assert.match(formatLocal(2, USD, "en"), /^US\$ less than /);
  assert.match(formatLocal(2, USD, "es"), /^US\$ menos de /);
  assert.doesNotMatch(formatLocal(2, USD, "en"), /\d\.\d{3}/);
  assert.doesNotMatch(formatLocal(2, USD, "es"), /\d,\d{3}/);
  assert.equal(formatLocal(250_000, ARS, "en"), "AR$ 200,000");
});

test("equivalent line always shows sats, bitcoin and local example amount", () => {
  const es = formatEquivalent(250_000, USD, "es");
  assert.match(es.line, /^250\.000 sats · 0,00250000 ₿ · ≈ /);
  assert.equal(es.local, "US$ 125");
  const en = formatEquivalent(80_000, UYU, "en");
  assert.match(en.line, /^80,000 sats · 0\.00080000 ₿ · ≈ /);
  assert.equal(en.local, "$U 1,600");
  assert.equal(currencyById([USD, UYU], "UYU").symbol, "$U");
});
