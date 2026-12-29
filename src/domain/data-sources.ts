/** Public pages for data shown in Mercado, Pulso and Comunidad. Names stay proper nouns. */

export type SourceRef = { name: string; href: string };

export const DATA_SOURCES = {
  hyperliquid: { name: "Hyperliquid", href: "https://hyperliquid.xyz" },
  binance: { name: "Binance", href: "https://www.binance.com" },
  okx: { name: "OKX", href: "https://www.okx.com" },
  coinbase: { name: "Coinbase", href: "https://www.coinbase.com" },
  yahoo: { name: "Yahoo Finance", href: "https://finance.yahoo.com/quote/BTC-USD" },
  blockchainInfo: { name: "blockchain.info", href: "https://www.blockchain.com/explorer" },
  alternativeMe: { name: "Alternative.me", href: "https://alternative.me/crypto/fear-and-greed-index/" },
  cryptokeyhole: { name: "CryptoKeyhole", href: "https://cryptokeyhole.com/etf-flows/" },
  polymarket: { name: "Polymarket", href: "https://polymarket.com/event/clarity-act-signed-into-law-in-2026" },
  mempool: { name: "mempool.space", href: "https://mempool.space" },
  blockstream: { name: "Blockstream", href: "https://blockstream.info" },
  bitcoinerLive: { name: "bitcoiner.live", href: "https://bitcoiner.live" },
  coingecko: { name: "CoinGecko", href: "https://www.coingecko.com/en/coins/bitcoin" },
  cryptocompare: { name: "CryptoCompare", href: "https://www.cryptocompare.com" },
  bitcoinMagazine: { name: "Bitcoin Magazine", href: "https://bitcoinmagazine.com" },
  optech: { name: "Optech", href: "https://bitcoinops.org" },
  coindesk: { name: "CoinDesk", href: "https://www.coindesk.com" },
  cointelegraph: { name: "Cointelegraph", href: "https://cointelegraph.com" },
  cryptoslate: { name: "CryptoSlate", href: "https://cryptoslate.com" },
  stackerNews: { name: "Stacker News", href: "https://stacker.news" },
  luma: { name: "Luma", href: "https://luma.com" },
  meetup: { name: "Meetup", href: "https://www.meetup.com" },
  eventbrite: { name: "Eventbrite", href: "https://www.eventbrite.com" },
  bybit: { name: "Bybit", href: "https://www.bybit.com" },
  bitget: { name: "Bitget", href: "https://www.bitget.com" },
  gate: { name: "Gate", href: "https://www.gate.io" },
  kucoin: { name: "KuCoin", href: "https://www.kucoin.com" },
  htx: { name: "HTX", href: "https://www.htx.com" },
  mexc: { name: "MEXC", href: "https://www.mexc.com" },
  kraken: { name: "Kraken", href: "https://www.kraken.com" },
  bingx: { name: "BingX", href: "https://bingx.com" },
} as const satisfies Record<string, SourceRef>;

/**
 * Frase y enlace de atribución de la API de Coingecko.
 * Términos: «Powered by Coingecko». La página de la API pide hipervínculo a https://www.coingecko.com/en/api.
 */
export const COINGECKO_ATTRIBUTION = {
  phrase: "Powered by Coingecko",
  href: "https://www.coingecko.com/en/api",
} as const;

export const CC_BY_40 = {
  name: "CC BY 4.0",
  href: "https://creativecommons.org/licenses/by/4.0/",
} as const;

const VENUE_BY_NAME: Record<string, SourceRef> = {
  Hyperliquid: DATA_SOURCES.hyperliquid,
  Binance: DATA_SOURCES.binance,
  OKX: DATA_SOURCES.okx,
  Bybit: DATA_SOURCES.bybit,
  Bitget: DATA_SOURCES.bitget,
  Gate: DATA_SOURCES.gate,
  KuCoin: DATA_SOURCES.kucoin,
  HTX: DATA_SOURCES.htx,
  MEXC: DATA_SOURCES.mexc,
  Kraken: DATA_SOURCES.kraken,
  BingX: DATA_SOURCES.bingx,
};

const NEWS_HOME: Record<string, SourceRef> = {
  "Bitcoin Magazine": DATA_SOURCES.bitcoinMagazine,
  Optech: DATA_SOURCES.optech,
  CoinDesk: DATA_SOURCES.coindesk,
  Cointelegraph: DATA_SOURCES.cointelegraph,
  CryptoSlate: DATA_SOURCES.cryptoslate,
  CryptoCompare: DATA_SOURCES.cryptocompare,
};

const EVENT_HOME: Record<string, SourceRef> = {
  Luma: DATA_SOURCES.luma,
  Meetup: DATA_SOURCES.meetup,
  Eventbrite: DATA_SOURCES.eventbrite,
};

export function httpsSource(name: string, href: string): SourceRef | null {
  return href.startsWith("https://") ? { name, href } : null;
}

export function priceSources(source: "hyperliquid" | "binance" | "okx" | "modelo"): SourceRef[] {
  if (source === "hyperliquid") return [DATA_SOURCES.hyperliquid, DATA_SOURCES.coinbase, DATA_SOURCES.blockchainInfo];
  if (source === "binance") return [DATA_SOURCES.binance, DATA_SOURCES.coinbase, DATA_SOURCES.blockchainInfo];
  if (source === "okx") return [DATA_SOURCES.okx, DATA_SOURCES.coinbase, DATA_SOURCES.blockchainInfo];
  return [DATA_SOURCES.yahoo, DATA_SOURCES.blockchainInfo];
}

export function livePriceSource(source: "hyperliquid" | "binance" | "okx" | "modelo"): SourceRef[] {
  if (source === "hyperliquid") return [DATA_SOURCES.hyperliquid];
  if (source === "binance") return [DATA_SOURCES.binance];
  if (source === "okx") return [DATA_SOURCES.okx];
  return [];
}

export function venueSources(names: string[] | undefined): SourceRef[] {
  if (!names?.length) return [];
  const out: SourceRef[] = [];
  const seen = new Set<string>();
  for (const name of names) {
    const hit = VENUE_BY_NAME[name];
    if (!hit || seen.has(hit.href)) continue;
    seen.add(hit.href);
    out.push(hit);
  }
  return out;
}

export function heatSources(
  source: "hyperliquid" | "binance" | "okx" | "modelo",
  venues: string[] | undefined,
): SourceRef[] {
  const fromVenues = venueSources(venues);
  if (fromVenues.length) return fromVenues;
  return livePriceSource(source);
}

export function longShortSources(
  source: "hyperliquid" | "binance" | "okx" | "modelo",
  venues: string[] | undefined,
): SourceRef[] {
  if (source === "hyperliquid" || (venues && venues.length >= 2)) return heatSources(source, venues);
  if (source === "binance") return [DATA_SOURCES.binance];
  return livePriceSource(source);
}

export function newsSourceRef(name: string, articleUrl: string): SourceRef | null {
  const home = NEWS_HOME[name];
  if (home) return home;
  return httpsSource(name, articleUrl);
}

export function eventPlatformSources(platforms: string[] | undefined): SourceRef[] {
  const names = platforms?.length ? platforms : ["Luma", "Meetup", "Eventbrite"];
  const out: SourceRef[] = [];
  const seen = new Set<string>();
  for (const name of names) {
    const hit = EVENT_HOME[name];
    if (!hit || seen.has(hit.name)) continue;
    seen.add(hit.name);
    out.push(hit);
  }
  return out.length ? out : [DATA_SOURCES.luma, DATA_SOURCES.meetup, DATA_SOURCES.eventbrite];
}

export const ONCHAIN_LIVE_SOURCES: SourceRef[] = [
  DATA_SOURCES.mempool,
  DATA_SOURCES.blockstream,
  DATA_SOURCES.bitcoinerLive,
  DATA_SOURCES.blockchainInfo,
];

export const ONCHAIN_PANEL_SOURCES: SourceRef[] = [
  DATA_SOURCES.blockchainInfo,
  DATA_SOURCES.mempool,
  DATA_SOURCES.blockstream,
  DATA_SOURCES.bitcoinerLive,
];

export const PULSE_FEED_SOURCES: SourceRef[] = [
  DATA_SOURCES.bitcoinMagazine,
  DATA_SOURCES.optech,
  DATA_SOURCES.coindesk,
  DATA_SOURCES.cointelegraph,
  DATA_SOURCES.cryptoslate,
  DATA_SOURCES.cryptocompare,
];

/** Widgets in Mercado, Pulso and Comunidad that show an external datum. */
export const SOURCED_WIDGETS = [
  { id: "price", file: "src/components/dashboard/desk-mercado.tsx" },
  { id: "ema", file: "src/components/dashboard/desk-mercado.tsx" },
  { id: "long-short", file: "src/components/dashboard/desk-mercado.tsx" },
  { id: "fg-stat", file: "src/components/dashboard/desk-mercado.tsx" },
  { id: "liq-stat", file: "src/components/dashboard/desk-mercado.tsx" },
  { id: "poc", file: "src/components/dashboard/market-widgets.tsx" },
  { id: "long-short-bar", file: "src/components/dashboard/market-widgets.tsx" },
  { id: "onchain-live", file: "src/components/dashboard/onchain-live.tsx" },
  { id: "chart", file: "src/components/dashboard/desk-mercado.tsx" },
  { id: "heatmap", file: "src/components/dashboard/desk-mercado.tsx" },
  { id: "etf", file: "src/components/dashboard/etf-flow.tsx" },
  { id: "liquidity", file: "src/components/dashboard/liquidity-panel.tsx" },
  { id: "onchain", file: "src/components/dashboard/onchain-panel.tsx" },
  { id: "fear-greed", file: "src/components/dashboard/fear-greed-panel.tsx" },
  { id: "clarity", file: "src/components/dashboard/clarity-panel.tsx" },
  { id: "pulse-news", file: "src/components/dashboard/news-cycle.tsx" },
  { id: "pulse-trends", file: "src/components/dashboard/news-cycle.tsx" },
  { id: "community-feed", file: "src/components/dashboard/community-feed.tsx" },
  { id: "events", file: "src/components/dashboard/network-events.tsx" },
] as const;
