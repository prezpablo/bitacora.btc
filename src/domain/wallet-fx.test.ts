import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { loadWalletFx, type WalletFxStore } from "../infrastructure/wallet-fx.ts";
import {
  formatMontevideoDay,
  parseCoinGeckoFx,
  STATIC_WALLET_RATES,
  WALLET_FX_RETRY_MS,
  WALLET_FX_TTL_MS,
} from "./wallet-fx.ts";

const GOOD = {
  bitcoin: { usd: 90_000, uyu: 3_600_000, ars: 100_000_000, brl: 500_000, mxn: 1_800_000, clp: 85_000_000, cop: 360_000_000 },
};

function memoryStore(init?: { at: number; data: ReturnType<typeof parseCoinGeckoFx> }, now = 1_000): WalletFxStore & { fetches: number } {
  let snap = init?.data ? { at: init.at, data: init.data } : null;
  const store = {
    fetches: 0,
    now: () => now,
    read: () => snap,
    write: (rates: NonNullable<typeof snap>["data"], at: number) => {
      snap = { at, data: rates };
      return true;
    },
    fetchRaw: async () => {
      store.fetches += 1;
      return GOOD;
    },
  };
  return store;
}

test("zod rejects incomplete, non-positive or non-finite CoinGecko rates", () => {
  assert.equal(parseCoinGeckoFx(GOOD)?.UYU, 3_600_000);
  assert.equal(parseCoinGeckoFx({ bitcoin: { ...GOOD.bitcoin, cop: undefined } }), null);
  assert.equal(parseCoinGeckoFx({ bitcoin: { ...GOOD.bitcoin, usd: 0 } }), null);
  assert.equal(parseCoinGeckoFx({ bitcoin: { ...GOOD.bitcoin, ars: -1 } }), null);
  assert.equal(parseCoinGeckoFx({ bitcoin: { ...GOOD.bitcoin, brl: Number.POSITIVE_INFINITY } }), null);
  assert.equal(parseCoinGeckoFx({ bitcoin: { usd: 1 } }), null);
});

test("a fresh snapshot is reused and CoinGecko is not called again the same day", async () => {
  const rates = parseCoinGeckoFx(GOOD)!;
  const store = memoryStore({ at: 1_000, data: rates }, 1_000 + WALLET_FX_TTL_MS - 1);
  const quote = await loadWalletFx(store);
  assert.equal(store.fetches, 0);
  assert.equal(quote.source, "coingecko");
  assert.equal(quote.at, 1_000);
  assert.equal(quote.rates.USD, 90_000);
});

test("after 24h the rate refreshes once and a failed refresh keeps the stale snapshot date", async () => {
  const rates = parseCoinGeckoFx(GOOD)!;
  const staleAt = Date.parse("2026-12-28T15:00:00.000Z");
  const now = staleAt + WALLET_FX_TTL_MS + 1;
  const store = memoryStore({ at: staleAt, data: rates }, now);
  store.fetchRaw = async () => {
    store.fetches += 1;
    throw new Error("down");
  };
  const quote = await loadWalletFx(store);
  assert.equal(store.fetches, 1);
  assert.equal(quote.source, "coingecko");
  assert.equal(quote.at, staleAt);
  assert.equal(formatMontevideoDay(quote.at!), "28/12/2026");
  assert.notEqual(formatMontevideoDay(quote.at!), formatMontevideoDay(now));
});

test("with no snapshot and a bad response the static fallback has no date", async () => {
  const store = memoryStore(undefined, Date.now());
  store.fetchRaw = async () => {
    store.fetches += 1;
    return { bitcoin: { usd: 1 } };
  };
  const quote = await loadWalletFx(store);
  assert.equal(quote.source, "static");
  assert.equal(quote.at, null);
  assert.deepEqual(quote.rates, STATIC_WALLET_RATES);
});

test("a failed fetch or a cache write error waits an hour before trying CoinGecko again", async () => {
  let now = 5_000;
  const store = memoryStore(undefined, now);
  store.now = () => now;
  store.fetchRaw = async () => {
    store.fetches += 1;
    throw new Error("down");
  };
  const first = await loadWalletFx(store);
  assert.equal(first.source, "static");
  assert.equal(store.fetches, 1);
  now += WALLET_FX_RETRY_MS - 1;
  const held = await loadWalletFx(store);
  assert.equal(held.source, "static");
  assert.equal(store.fetches, 1);
  now += 2;
  await loadWalletFx(store);
  assert.equal(store.fetches, 2);

  const rates = parseCoinGeckoFx(GOOD)!;
  let writes = 0;
  const writer = memoryStore(undefined, 20_000);
  writer.fetchRaw = async () => {
    writer.fetches += 1;
    return GOOD;
  };
  writer.write = () => {
    writes += 1;
    return false;
  };
  const live = await loadWalletFx(writer);
  assert.equal(live.source, "coingecko");
  assert.equal(live.rates.USD, rates.USD);
  assert.equal(writer.fetches, 1);
  assert.equal(writes, 1);
  await loadWalletFx(writer);
  assert.equal(writer.fetches, 1);
});

test("the quote note stays in a loading state until the server answers", () => {
  const hook = readFileSync(new URL("../components/aprender/use-wallet-fx.ts", import.meta.url), "utf8");
  const note = readFileSync(new URL("../components/aprender/fx-rate-note.tsx", import.meta.url), "utf8");
  const copy = readFileSync(new URL("../content/aprender/copy.ts", import.meta.url), "utf8");
  assert.match(hook, /loading: true/);
  assert.match(hook, /loading: false/);
  assert.match(note, /aria-live="polite"/);
  assert.match(note, /fxLoading/);
  assert.match(note, /opensNewTab/);
  assert.match(copy, /Cargando cotización…/);
  assert.match(copy, /Carregando cotação…/);
  assert.match(copy, /Loading quote…/);
  const lab = readFileSync(new URL("../components/aprender/lab-path.tsx", import.meta.url), "utf8");
  assert.match(lab, /aria-label=\{`\$\{pack\.path\.open\}: \$\{pack\.path\.warmupLabel\}`\}/);
  assert.match(lab, /aria-label=\{`\$\{pack\.path\.open\}: \$\{labStopTitle\(lang, n\)\}`\}/);
});

test("Montevideo day uses the snapshot instant, not the UTC calendar day", () => {
  // 02:30 UTC on 31 Dec is still 30 Dec in America/Montevideo.
  assert.equal(formatMontevideoDay(Date.parse("2026-12-31T02:30:00.000Z")), "30/12/2026");
});

test("WalletSim labels switch and the browser never calls CoinGecko or stores the rate", () => {
  const note = readFileSync(new URL("../components/aprender/fx-rate-note.tsx", import.meta.url), "utf8");
  const hook = readFileSync(new URL("../components/aprender/use-wallet-fx.ts", import.meta.url), "utf8");
  const sim = readFileSync(new URL("../components/aprender/wallet-sim.tsx", import.meta.url), "utf8");
  const mind = readFileSync(new URL("../components/aprender/wallet-mind-stop.tsx", import.meta.url), "utf8");
  assert.match(note, /fxStaticRates/);
  assert.match(note, /fxDailyBefore/);
  assert.match(note, /Powered by CoinGecko/);
  assert.match(note, /COINGECKO_ATTRIBUTION\.href/);
  assert.doesNotMatch(note, /oficial|parallel|paralelo|blue/i);
  for (const src of [note, hook, sim, mind]) {
    assert.doesNotMatch(src, /api\.coingecko\.com/);
    assert.doesNotMatch(src, /localStorage|sessionStorage/);
  }
  assert.match(sim, /FxRateNote/);
  assert.match(mind, /FxRateNote/);
  const progress = readFileSync(new URL("./aprender-progress.ts", import.meta.url), "utf8");
  assert.doesNotMatch(progress, /wallet-fx|coingecko|illustrativePerBtc/);
});
