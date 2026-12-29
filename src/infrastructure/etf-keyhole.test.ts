import assert from "node:assert/strict";
import { test } from "node:test";
import { etfPayloadFromKeyhole } from "./extra-feeds.ts";

const sample = {
  asset: "BTC",
  from: "2026-12-22",
  t: [0, 1, 2],
  n: [-10, 4, 2],
  p: [50_000, 50_000, 40_000],
  c: [100, 104, 106],
  f: {
    IBIT: [-8, 3, 2],
    HODL: [-2, 1, null],
  },
  licence: "https://creativecommons.org/licenses/by/4.0/",
  page: "https://cryptokeyhole.com/etf-flows/",
};

test("CryptoKeyhole days become USD-million flows and keep the last BTC figure", () => {
  const data = etfPayloadFromKeyhole(sample);
  assert.equal(data.source, "CryptoKeyhole");
  assert.equal(data.url, "https://cryptokeyhole.com/etf-flows/");
  assert.equal(data.lastDate, "2026-12-24");
  assert.equal(data.lastBtc, 2);
  assert.equal(data.lastUsdM, 0.08);
  assert.deepEqual(
    data.series.map((p) => p.v),
    [-0.5, 0.2, 0.08],
  );
  assert.deepEqual(data.funds, [{ ticker: "IBIT", usdM: 0.08 }]);
});

test("a CryptoKeyhole payload with mismatched lengths is rejected", () => {
  assert.throws(() => etfPayloadFromKeyhole({ ...sample, n: [1] }));
});
