import { lazy, Suspense, type RefObject } from "react";
import RefreshCw from "lucide-react/icons/refresh-cw";
import type { ChartRange, MaKey } from "@/domain";
import {
  DATA_SOURCES,
  heatSources,
  livePriceSource,
  longShortSources,
  priceSources,
} from "@/domain/data-sources";
import { MARKET_HUB, roomHub } from "@/domain/nav";
import { formatMarketClock } from "@/domain/market-clock";
import { cn, formatPct, formatUsd } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClarityPanel } from "./clarity-panel";
import { ClientOnly } from "./client-only";
import { FearGreedPanel } from "./fear-greed-panel";
import { HubIndex } from "./hub-index";
import { LiquidityPanel } from "./liquidity-panel";
import { OnchainPanel } from "./onchain-panel";
import { OnchainLiveBar } from "./onchain-live";
import { LazyMount } from "@/components/lazy-mount";
import { useT } from "@/lib/i18n";
import { MaToggles, Segmented, HeatToggle } from "./segmented";
import { fgLabel, LongShortBar, PocCallout, Stat } from "./market-widgets";
import { SourceCredit } from "./source-credit";
import type { useDeskMarket } from "./use-desk-market";

const EtfFlowPanel = lazy(() => import("./etf-flow").then((m) => ({ default: m.EtfFlowPanel })));
const PriceChart = lazy(() => import("./price-chart").then((m) => ({ default: m.PriceChart })));

const CHART_RANGES: { value: ChartRange; label: string }[] = [
  { value: "1d", label: "1D" },
  { value: "1w", label: "1S" },
  { value: "1m", label: "1M" },
  { value: "6m", label: "6M" },
];

type DeskMarket = ReturnType<typeof useDeskMarket>;

export function DeskMercado({
  liveRef,
  data,
}: {
  liveRef: RefObject<HTMLDivElement | null>;
  data: DeskMarket;
}) {
  const t = useT();
  const {
    range,
    setRange,
    ma,
    setMa,
    heatOn,
    setHeatOn,
    query,
    extras,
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
  } = data;
  const livePx = livePriceSource(market.source);
  const chartPx = priceSources(market.source);
  const heatPx = heatSources(market.source, market.liqVenues);
  const lsPx = longShortSources(market.source, market.liqVenues);

  return (
    <>
      <section id="mercado" data-room="mercado" ref={liveRef} className="scroll-mt-[var(--header-offset)] space-y-3">
        <HubIndex {...roomHub("mercado")} items={MARKET_HUB} />
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-base text-pretty text-muted-foreground">
              {t("mercadoLead")}
            </p>
            <p className="mt-2 text-xs text-pretty text-muted-foreground">{t("marketDisclaimer")}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right">
              <Badge>
                {rangePending || (query.isLoading && !query.data)
                  ? t("loading")
                  : market.source === "hyperliquid"
                    ? t("srcHl")
                    : market.source === "binance"
                      ? t("srcBn")
                      : market.source === "okx"
                        ? t("srcOkx")
                        : t("srcModel")}
              </Badge>
              {updatedAt ? (
                <p className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
                  {query.isFetching ? t("updating") : t("marketAct", { when: formatMarketClock(updatedAt) })}
                </p>
              ) : null}
              <SourceCredit sources={livePx} className="mt-1" />
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("refresh")}
              onClick={() => {
                query.refetch();
                extras.refetch();
                tick.refetch();
              }}
            >
              <RefreshCw className={cn("size-4", fetching && "animate-spin")} />
            </Button>
          </div>
        </div>

        <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          <Stat
            label={market.source === "modelo" ? t("srcModel") : t("statPrice")}
            value={pricePulse ? `${priceText} ${pricePulse.dir === "up" ? "▲" : "▼"}` : priceText}
            valueClass={pricePulse?.animate ? (pricePulse.dir === "up" ? "price-flash-up" : "price-flash-down") : pricePulse ? (pricePulse.dir === "up" ? "ink-up" : "ink-down") : undefined}
            flashKey={pricePulse?.at}
            hint={market.source === "modelo" ? t("notQuote") : formatPct(market.change24h)}
            hintClass={market.source === "modelo" ? undefined : up ? "ink-up" : "ink-down"}
            credit={<SourceCredit sources={chartPx} className="mt-1" />}
          />
          <Stat
            label={t("statEma")}
            value={market.emaNow.ema6m ? formatUsd(market.emaNow.ema6m, 0) : "—"}
            hint={dist6m != null ? `${formatPct(dist6m)} ${t("vsPrice")}` : ""}
            credit={<SourceCredit sources={chartPx} className="mt-1" />}
          />
          <Stat
            label={t("statLs")}
            value={`${market.longPct.toFixed(1)}%`}
            hint={`${t("short")} ${market.shortPct.toFixed(1)}%`}
            credit={<SourceCredit sources={lsPx} className="mt-1" />}
          />
          <Stat
            label={t("statFg")}
            value={fg ? String(fg.value) : "—"}
            hint={fg ? fgLabel(fg.classification, t) : "Alternative.me"}
            hintClass={fg ? (fgUp ? "ink-up" : "ink-down") : undefined}
            credit={<SourceCredit sources={DATA_SOURCES.alternativeMe} className="mt-1" />}
          />
          <Stat
            label={t("statLiq")}
            value={liqData ? String(liqData.score) : "—"}
            hint={liqData ? `${liqData.spreadBps.toFixed(2)} ${t("spread")}` : t("okxBook")}
            credit={<SourceCredit sources={DATA_SOURCES.okx} className="mt-1" />}
          />
        </section>

        <PocCallout poc={poc} price={market.price} sources={heatPx} />

        <OnchainLiveBar data={onchainLive.data ?? extras.data?.onchain ?? null} />

        <LongShortBar longPct={market.longPct} shortPct={market.shortPct} sources={lsPx} />

        <section className="overflow-hidden rounded-lg bg-card shadow-[var(--shadow-border)]">
          <div className="flex flex-col gap-1.5 border-b border-border px-2 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-3">
            <Segmented
              ariaLabel={t("chartPeriod")}
              value={range}
              options={CHART_RANGES}
              onChange={setRange}
            />
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-1 sm:justify-end">
              <MaToggles
                enabled={ma}
                onToggle={(key) =>
                  setMa((prev) => ({ ...prev, [key]: !prev[key as MaKey] }))
                }
              />
              <HeatToggle on={heatOn} onToggle={() => setHeatOn((v) => !v)} />
            </div>
          </div>
          {rangePending ? (
            <p role="status" className="border-b border-border bg-card px-3 py-2 text-sm font-medium text-foreground">
              {t("rangeLoading")}
            </p>
          ) : null}
          <div className="bg-plot">
            <LazyMount fallback={<div className="bit-stage bg-plot" />} minHeight="14rem">
              <ClientOnly fallback={<div className="bit-stage bg-plot" />}>
                <Suspense fallback={<div className="bit-stage bg-plot" />}>
                  <PriceChart market={market} enabled={ma} heatOn={heatOn} summary={priceSum} pulse={pricePulse} />
                </Suspense>
              </ClientOnly>
            </LazyMount>
          </div>
          <div className="space-y-1 border-t border-border px-3 py-2">
            <p className="text-xs text-pretty text-muted-foreground">
              <span className="text-foreground">{priceSum}</span> {t("chartDisclaimer")}
              {heatOn ? ` ${t("heatLegend")}` : ""}
            </p>
            <SourceCredit sources={chartPx} />
            {heatOn ? <SourceCredit sources={heatPx} /> : null}
          </div>
        </section>
        <Suspense fallback={null}>
          <EtfFlowPanel data={etfFlows.data ?? null} />
        </Suspense>
        {showRed ? (
          <section id="red" className="scroll-mt-[var(--header-offset)] space-y-3">
            <h3 className="font-display text-xl font-medium tracking-tight text-foreground sm:text-2xl">{t("redTitle")}</h3>
            <LiquidityPanel data={liqData} />
            <div className="grid gap-3 lg:grid-cols-3">
              <OnchainPanel data={onchainPanel} priceDelta={priceDelta} />
              <FearGreedPanel data={fg} />
              <ClarityPanel data={extras.data?.clarity ?? null} />
            </div>
          </section>
        ) : (
          <span id="red" className="sr-only" />
        )}
      </section>

      {query.isError && (
        <p className="text-sm text-short">
          {t("marketFail")}
        </p>
      )}
    </>
  );
}
