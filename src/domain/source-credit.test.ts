import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  COINGECKO_ATTRIBUTION,
  DATA_SOURCES,
  SOURCED_WIDGETS,
  eventPlatformSources,
  heatSources,
  newsSourceRef,
  priceSources,
} from "./data-sources.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

test("every registered Mercado/Pulso/Comunidad widget renders SourceCredit", () => {
  const credit = read("src/components/dashboard/source-credit.tsx");
  assert.match(credit, /data-source-credit/);
  assert.match(credit, /target="_blank"/);
  assert.match(credit, /rel="noopener noreferrer"/);
  assert.match(credit, /sourceCreditAria/);
  assert.match(credit, /href\.startsWith\("https:\/\/"\)/);

  const files = new Set(SOURCED_WIDGETS.map((w) => w.file));
  for (const file of files) {
    const src = read(file);
    assert.match(src, /SourceCredit/, `${file} lacks SourceCredit`);
  }

  const ids = SOURCED_WIDGETS.map((w) => w.id);
  for (const need of [
    "price",
    "heatmap",
    "etf",
    "fear-greed",
    "clarity",
    "liquidity",
    "onchain",
    "onchain-live",
    "pulse-news",
    "pulse-trends",
    "community-feed",
    "events",
    "long-short",
    "poc",
  ]) {
    assert.ok(ids.includes(need), `registry missing ${need}`);
  }
});

test("ETF panel credits CryptoKeyhole and the CC BY 4.0 licence", () => {
  assert.equal(DATA_SOURCES.cryptokeyhole.href, "https://cryptokeyhole.com/etf-flows/");
  const panel = read("src/components/dashboard/etf-flow.tsx");
  assert.match(panel, /DATA_SOURCES\.cryptokeyhole/);
  assert.match(panel, /CC_BY_40/);
  assert.match(panel, /etfAdapted/);
  assert.match(panel, /etfCover/);
  assert.match(panel, /etfCoverPartial/);
  assert.match(panel, /coverN/);
  const i18n = read("src/lib/i18n.ts");
  assert.match(i18n, /Cubre \{n\} ETF de bitcoin al contado de EE\. UU\. \(no todos\)\./);
  assert.match(i18n, /Cubre parte de los ETF de bitcoin al contado de EE\. UU\./);
  assert.match(i18n, /Covers \{n\} US spot bitcoin ETFs \(not all of them\)\./);
  assert.match(i18n, /Covers part of the US spot bitcoin ETFs\./);
  assert.match(i18n, /Cobre \{n\} ETFs de bitcoin à vista dos EUA \(não todos\)\./);
  assert.match(i18n, /Cobre parte dos ETFs de bitcoin à vista dos EUA\./);
  assert.doesNotMatch(i18n, /de los 12 ETF|of the 12 US spot|dos 12 ETF/);
  assert.doesNotMatch(panel, /Bitbo|bitbo/);
  const credit = read("src/components/dashboard/source-credit.tsx");
  assert.match(credit, /suffix/);
});

test("every data source href is https and named", () => {
  for (const [id, src] of Object.entries(DATA_SOURCES)) {
    assert.ok(src.name.trim(), id);
    assert.match(src.href, /^https:\/\//, id);
  }
});

test("source credit copy exists in es, pt and en", () => {
  const i18n = read("src/lib/i18n.ts");
  assert.equal([...i18n.matchAll(/sourceCredit: "/g)].length, 3);
  assert.equal([...i18n.matchAll(/sourceCreditAria: "/g)].length, 3);
  assert.match(i18n, /sourceCredit: "Fuente"/);
  assert.match(i18n, /sourceCredit: "Source"/);
  assert.match(i18n, /sourceCredit: "Fonte"/);
});

test("heatmap, price, news and events resolve public https pages", () => {
  assert.deepEqual(
    heatSources("binance", ["Binance", "OKX", "Bybit"]).map((s) => s.name),
    ["Binance", "OKX", "Bybit"],
  );
  assert.ok(priceSources("binance").every((s) => s.href.startsWith("https://")));
  assert.equal(newsSourceRef("CoinDesk", "https://www.coindesk.com/x")?.href, DATA_SOURCES.coindesk.href);
  assert.equal(newsSourceRef("Unknown Wire", "https://example.com/a")?.href, "https://example.com/a");
  assert.equal(newsSourceRef("Unknown Wire", "http://example.com/a"), null);
  assert.deepEqual(
    eventPlatformSources(["Luma", "Meetup"]).map((s) => s.name),
    ["Luma", "Meetup"],
  );
});

test("Pulso trends show the Coingecko API attribution phrase and link", () => {
  assert.equal(COINGECKO_ATTRIBUTION.phrase, "Powered by Coingecko");
  assert.equal(COINGECKO_ATTRIBUTION.href, "https://www.coingecko.com/en/api");
  const news = read("src/components/dashboard/news-cycle.tsx");
  assert.match(news, /COINGECKO_ATTRIBUTION/);
  assert.match(news, /COINGECKO_ATTRIBUTION\.phrase/);
  assert.match(news, /COINGECKO_ATTRIBUTION\.href/);
  assert.match(news, /rel="noopener noreferrer"/);
  assert.match(news, /data-source-credit/);
  assert.doesNotMatch(news, /DATA_SOURCES\.coingecko/);
});

test("section widgets that fetch external data stay on the credit registry", () => {
  const watched = [
    "src/components/dashboard/desk-mercado.tsx",
    "src/components/dashboard/market-widgets.tsx",
    "src/components/dashboard/etf-flow.tsx",
    "src/components/dashboard/fear-greed-panel.tsx",
    "src/components/dashboard/clarity-panel.tsx",
    "src/components/dashboard/liquidity-panel.tsx",
    "src/components/dashboard/onchain-panel.tsx",
    "src/components/dashboard/onchain-live.tsx",
    "src/components/dashboard/news-cycle.tsx",
    "src/components/dashboard/community-feed.tsx",
    "src/components/dashboard/network-events.tsx",
  ];
  const registered = new Set(SOURCED_WIDGETS.map((w) => w.file));
  for (const file of watched) {
    assert.ok(registered.has(file), `${file} shows sourced data and must stay in SOURCED_WIDGETS`);
    assert.match(read(file), /SourceCredit/, `${file} lacks a visible source credit`);
  }
});
