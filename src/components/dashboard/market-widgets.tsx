import { useEffect, useRef, useState, type ReactNode } from "react";
import type { SourceRef } from "@/domain/data-sources";
import { cn, formatUsd } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import { SourceCredit } from "./source-credit";

export function fgLabel(
  classification: string,
  t: (k: "fgExtFear" | "fgExtGreed" | "fgFear" | "fgGreed" | "fgNeutral") => string,
): string {
  if (classification === "Extreme Fear") return t("fgExtFear");
  if (classification === "Extreme Greed") return t("fgExtGreed");
  if (classification === "Fear") return t("fgFear");
  if (classification === "Greed") return t("fgGreed");
  return t("fgNeutral");
}

export function PocCallout({
  poc,
  price,
  sources,
}: {
  poc: number | null;
  price: number;
  sources: SourceRef[];
}) {
  const t = useT();
  const ready = poc != null && poc > 0 && price > 0;
  const above = ready ? poc > price : false;
  const dist = ready ? (Math.abs(price - poc) / poc) * 100 : null;
  return (
    <section className="rounded-2xl bg-card px-4 py-3 shadow-[var(--shadow-border)] sm:px-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <span className="rounded bg-primary px-1.5 py-0.5 text-primary-foreground">POC LIQ</span>
            {t("pocWeekly")}
          </p>
          <p className="mt-1 font-mono text-2xl tabular-nums tracking-tight text-primary sm:text-3xl">
            {ready ? formatUsd(poc, 0) : "—"}
          </p>
        </div>
        {dist != null ? (
          <p className="font-mono text-sm tabular-nums text-muted-foreground">
            {dist.toFixed(1)}% {above ? t("pocAbove") : t("pocBelow")} {t("pocOfPrice")}
          </p>
        ) : null}
      </div>
      <p className="mt-2 text-sm text-pretty text-muted-foreground">
        {ready ? t("pocBody") : t("pocWait")}
      </p>
      <SourceCredit sources={sources} className="mt-2" />
    </section>
  );
}

export function LongShortBar({
  longPct,
  shortPct,
  sources,
}: {
  longPct: number;
  shortPct: number;
  sources: SourceRef[];
}) {
  const t = useT();
  const long = Number.isFinite(longPct) ? Math.max(0, longPct) : 50;
  const short = Number.isFinite(shortPct) ? Math.max(0, shortPct) : 50;
  const sum = long + short || 1;
  const lw = (long / sum) * 100;
  const sw = (short / sum) * 100;
  return (
    <div className="space-y-1">
    <div
      className="flex h-11 overflow-hidden rounded-xl"
      role="img"
      aria-label={t("lsAria", { long: long.toFixed(1), short: short.toFixed(1) })}
    >
      <div
        className="flex min-w-0 items-center justify-between gap-2 bg-long px-3 text-[#1d1d1b]"
        style={{ width: `${lw}%` }}
      >
        {lw >= 20 ? (
          <>
            <span className="text-xs font-medium tracking-wide uppercase">Long</span>
            <span className="font-mono text-sm font-semibold tabular-nums">{long.toFixed(1)}%</span>
          </>
        ) : null}
      </div>
      <div
        className="flex min-w-0 items-center justify-end gap-2 bg-short px-3 text-primary-foreground"
        style={{ width: `${sw}%` }}
      >
        {sw >= 20 ? (
          <>
            <span className="font-mono text-sm font-semibold tabular-nums">{short.toFixed(1)}%</span>
            <span className="text-xs font-medium tracking-wide uppercase">Short</span>
          </>
        ) : null}
      </div>
    </div>
    <SourceCredit sources={sources} />
    </div>
  );
}

export function usePricePulse(price: number) {
  const prev = useRef(price);
  const [pulse, setPulse] = useState<{ dir: "up" | "down"; at: number; animate: boolean } | null>(null);
  useEffect(() => {
    if (!(price > 0) || price === prev.current) return;
    const dir: "up" | "down" = price > prev.current ? "up" : "down";
    prev.current = price;
    const at = Date.now();
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPulse({ dir, at, animate });
    const id = window.setTimeout(() => {
      setPulse((cur) => (cur && cur.at === at ? null : cur));
    }, 600);
    return () => window.clearTimeout(id);
  }, [price]);
  return pulse;
}

export function Stat({
  label,
  value,
  hint,
  hintClass,
  valueClass,
  flashKey,
  credit,
}: {
  label: string;
  value: string;
  hint?: string;
  hintClass?: string;
  valueClass?: string;
  flashKey?: number;
  credit?: ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-card px-3 py-2 shadow-[var(--shadow-border)] sm:px-4">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase whitespace-nowrap">
        {label}
      </p>
      <p key={flashKey ?? "price"} className={cn("mt-0.5 truncate font-mono text-lg tabular-nums text-foreground sm:text-xl", valueClass)}>
        {value}
      </p>
      {hint ? (
        <p className={cn("mt-0.5 font-mono text-sm tabular-nums", hintClass ?? "text-muted-foreground")}>
          {hint}
        </p>
      ) : null}
      {credit}
    </div>
  );
}
