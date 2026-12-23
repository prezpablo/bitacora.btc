import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { applyTick, type ChartRange, type LiqRange, type MaKey } from "@/domain";
import { formatMarketClock } from "@/domain/market-clock";
import { buildModelMarket } from "@/application";
import { getDeskExtras, getEtfFlows, getMarket, getOnchainLive, getPulse, getTick } from "@/infrastructure/server-fns";
import { formatUsd } from "@/lib/utils";
import { useAppLang, useT } from "@/lib/i18n";
import { slowNet } from "@/lib/net";
import { useDeskFetch } from "./use-desk-fetch";
import { usePricePulse } from "./market-widgets";

const DEFAULT_MA: Record<MaKey, boolean> = {
  ema1d: true,
  ema1w: true,
  ema1m: true,
  ema6m: true,
};

function defaultMa(): Record<MaKey, boolean> {
  if (typeof window !== "undefined" && window.matchMedia("(max-width: 39.99rem)").matches) {
    return { ema1d: true, ema1w: false, ema1m: false, ema6m: false };
  }
  return DEFAULT_MA;
}

function asLiq(range: ChartRange): LiqRange {
  return range === "6m" ? "1m" : range;
}

export function useDeskMarket({
  sector,
  tab,
  hash,
  liveShown,
}: {
  sector: string;
  tab: string;
  hash: string | undefined;
  liveShown: boolean;
}) {
  const [range, setRange] = useState<ChartRange>("1w");
  const [ma, setMa] = useState(defaultMa);
  const [heatOn, setHeatOn] = useState(true);
  useEffect(() => {
    if (window.matchMedia("(max-width: 39.99rem)").matches) setHeatOn(false);
  }, []);
  const liq = asLiq(range);
  const uiLang = useAppLang();
  const t = useT();
  const { allowFetch, clockReady, liveOk } = useDeskFetch();
  const wantLive = liveShown || sector === "mercado" || tab === "red" || tab === "datos";

  const fallback = useMemo(() => buildModelMarket(range, liq), [range, liq]);

  const query = useQuery({
    queryKey: ["market", range, liq],
    queryFn: () => getMarket({ data: { range, liq } }),
    enabled: allowFetch && liveOk && wantLive,
    staleTime: 8_000,
    refetchOnMount: false,
    refetchInterval: (q) => (q.state.status === "error" ? 8_000 : 12_000),
    refetchOnWindowFocus: false,
    retry: 2,
    placeholderData: (prev) => (prev && prev.tf === range ? prev : undefined),
  });

  const extras = useQuery({
    queryKey: ["extras", range],
    queryFn: () => getDeskExtras({ data: { range } }),
    enabled: allowFetch && liveOk && wantLive,
    staleTime: 20_000,
    refetchOnMount: false,
    refetchInterval: 30_000,
    refetchOnWindowFocus: false,
    retry: 2,
    placeholderData: (prev) => prev,
  });

  const pulse = useQuery({
    queryKey: ["pulse", uiLang],
    queryFn: () => getPulse({ data: { lang: uiLang } }),
    enabled: allowFetch && liveOk,
    staleTime: 90_000,
    refetchInterval: 120_000,
    refetchOnWindowFocus: true,
    retry: 2,
  });

  const tick = useQuery({
    queryKey: ["tick"],
    queryFn: () => getTick(),
    enabled: allowFetch && liveOk && wantLive,
    staleTime: 1_500,
    refetchInterval: () => (slowNet() ? 15_000 : 2_000),
    refetchOnWindowFocus: false,
    retry: 1,
    placeholderData: (prev) => prev,
  });

  const onchainLive = useQuery({
    queryKey: ["onchain-live"],
    queryFn: () => getOnchainLive(),
    enabled: allowFetch && liveOk && wantLive,
    staleTime: 5_000,
    refetchOnMount: false,
    refetchInterval: () => (slowNet() ? 20_000 : 8_000),
    refetchOnWindowFocus: false,
    retry: 2,
    placeholderData: (prev) => prev,
  });
  const etfFlows = useQuery({
    queryKey: ["etf-flows"],
    queryFn: () => getEtfFlows(),
    enabled: allowFetch && liveOk && wantLive,
    staleTime: 10 * 60_000,
    refetchOnMount: "always",
    refetchInterval: 10 * 60_000,
    retry: 2,
    placeholderData: (prev) => prev,
  });

  useEffect(() => {
    if (!allowFetch || !liveOk) return;
    if (hash && hash !== "mercado") return;
    void query.refetch();
    void extras.refetch();
    void tick.refetch();
    void onchainLive.refetch();
    void etfFlows.refetch();
  }, [allowFetch, hash, range, liq]);

  const rangeCache = useRef(new Map<ChartRange, NonNullable<typeof query.data>>());
  if (query.data?.tf) rangeCache.current.set(query.data.tf, query.data);
  const ranged = query.data?.tf === range ? query.data : rangeCache.current.get(range);
  const rangePending = !ranged && query.isFetching;
  const market = useMemo(() => {
    const base = ranged ?? fallback;
    return tick.data ? applyTick(base, tick.data) : base;
  }, [ranged, fallback, tick.data]);
  const pricePulse = usePricePulse(market.price);
  const fetching = query.isFetching || extras.isFetching;
  const payloadAsOf = market.asOf > 0 ? market.asOf : 0;
  const updatedAt = clockReady ? tick.dataUpdatedAt || query.dataUpdatedAt || payloadAsOf : payloadAsOf;
  const priceText = formatUsd(market.price, 0);
  const priceSum = market.source === "modelo"
    ? t(updatedAt ? "priceSumModel" : "priceSumModelZone", { price: priceText, when: updatedAt ? formatMarketClock(updatedAt) : "" })
    : t(updatedAt ? "priceSum" : "priceSumZone", { price: priceText, when: updatedAt ? formatMarketClock(updatedAt) : "" });
  const up = (market?.change24h ?? 0) >= 0;

  const dist6m = useMemo(() => {
    if (!market?.emaNow.ema6m || !market.price) return null;
    return ((market.price - market.emaNow.ema6m) / market.emaNow.ema6m) * 100;
  }, [market]);

  const poc = market.poc;
  const fg = extras.data?.fearGreed ?? null;
  const fgUp = (fg?.value ?? 50) >= 50;
  const liqData = extras.data?.liquidity ?? null;

  const priceDelta = useMemo(() => {
    const c = market.candles;
    if (c.length < 2) return null;
    const last = c[c.length - 1]!;
    const from = last.t - (market.lookbackMs || 7 * 86_400_000);
    const first = c.find((x) => x.t >= from) ?? c[0]!;
    if (!first.close) return null;
    return ((last.close - first.close) / first.close) * 100;
  }, [market.candles, market.lookbackMs]);

  const onchainPanel = extras.data?.onchain
    ? { ...extras.data.onchain, ...onchainLive.data }
    : extras.data?.onchain ?? null;
  const showRed = Boolean(liqData || onchainPanel || fg || extras.data?.clarity);

  return {
    range,
    setRange,
    ma,
    setMa,
    heatOn,
    setHeatOn,
    query,
    extras,
    pulse,
    tick,
    onchainLive,
    etfFlows,
    market,
    pricePulse,
    fetching,
    updatedAt,
    priceText,
    priceSum,
    up,
    dist6m,
    poc,
    fg,
    fgUp,
    liqData,
    priceDelta,
    onchainPanel,
    showRed,
    rangePending,
  };
}
