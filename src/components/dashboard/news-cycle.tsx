import { useEffect, useState } from "react";
import ExternalLink from "lucide-react/icons/external-link";
import Radio from "lucide-react/icons/radio";
import type { NewsItem, PulsePayload } from "@/domain";
import { COINGECKO_ATTRIBUTION, PULSE_FEED_SOURCES, newsSourceRef } from "@/domain/data-sources";
import { onlyBtcTrends, stripFeedAds } from "@/domain/pulse-copy";
import { formatAgo, useAppLang, useT } from "@/lib/i18n";
import { usePrefersReducedMotion } from "@/lib/motion";
import { SourceCredit } from "./source-credit";
import { StaleStamp } from "./stale-stamp";
import { LANGS, useLocale } from "@/lib/locale";
import { cn } from "@/lib/utils";

const PULSE_MS = 8_000;

function headline(item: { title: string; sourceLang?: string }) {
  const lang = item.sourceLang?.toUpperCase();
  return lang ? `${item.title} (${lang})` : item.title;
}

function NewsSourceCredit({ name, url }: { name: string; url: string }) {
  const credit = newsSourceRef(name, url);
  return credit ? <SourceCredit sources={credit} className="mt-1" /> : null;
}

export function NewsCycle({ data, fetching = false }: { data: PulsePayload | null; fetching?: boolean }) {
  const lang = useAppLang();
  const setLang = useLocale((s) => s.setLang);
  const t = useT();
  const news: NewsItem[] = (data?.news ?? []).map((item) => ({
    ...item,
    title: stripFeedAds(item.title),
    summary: item.summary ? stripFeedAds(item.summary) : item.summary,
  }));
  const trends = onlyBtcTrends(data?.trends ?? []);
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const [hot, setHot] = useState(false);
  const reduceMotion = usePrefersReducedMotion();
  const n = news.length;
  const asOf = data?.asOf;
  const trStatus = fetching ? "loading" : (data?.translate?.status ?? (n ? "ok" : "off"));
  const paused = held || hot;

  useEffect(() => {
    setI(0);
  }, [asOf, lang]);

  useEffect(() => {
    if (n < 2 || paused || reduceMotion) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % n), PULSE_MS);
    return () => window.clearInterval(id);
  }, [n, asOf, paused, reduceMotion]);

  const featured = n ? news[i % n] : null;
  const rest = n ? news.filter((_, idx) => idx !== i % n).slice(0, 5) : [];

  return (
    <section
      className="rounded-2xl bg-card p-4 shadow-[var(--shadow-border)] sm:p-5"
      onMouseEnter={() => setHot(true)}
      onMouseLeave={() => setHot(false)}
      onFocus={() => setHot(true)}
      onBlur={(e) => {
        const next = e.relatedTarget;
        if (!(next instanceof Node) || !e.currentTarget.contains(next)) setHot(false);
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="pulso-title" tabIndex={-1} className="flex items-center gap-2 text-base font-medium text-foreground">
            <Radio className="size-4 text-long" aria-hidden="true" />
            {t("pulseTitle")}
          </h2>
          <p className="text-sm text-pretty text-muted-foreground">
            {t("pulseLead")}
          </p>
          <p className="text-sm text-pretty text-muted-foreground">{t("pulseNote")}</p>
          <SourceCredit sources={PULSE_FEED_SOURCES} className="mt-1" />
          <StaleStamp asOf={asOf} />
          <div role="group" aria-label={t("langAria")} className="mt-2 inline-flex rounded-md bg-elevated p-0.5 shadow-[var(--shadow-border)]">
            {LANGS.map((l) => (
              <button
                key={l.value}
                type="button"
                onClick={() => setLang(l.value)}
                className={cn(
                  "h-8 min-h-6 min-w-6 rounded px-2 font-mono text-xs font-medium",
                  lang === l.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
                aria-pressed={lang === l.value}
              >
                {l.short}
              </button>
            ))}
          </div>
        </div>
        {n ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-md bg-elevated px-2 py-1 text-xs font-medium text-foreground"
              onClick={() => setHeld((v) => !v)}
              aria-pressed={held}
            >
              {held ? t("pulsePlay") : t("pulsePause")}
            </button>
            <p className="font-mono text-xs tabular-nums text-muted-foreground">
              {((i % n) + 1).toString().padStart(2, "0")}/{n.toString().padStart(2, "0")}
            </p>
          </div>
        ) : null}
      </div>

      {trStatus === "loading" ? (
        <p className="mt-2 text-sm text-muted-foreground" role="status">
          {t("pulseTranslating")}
        </p>
      ) : trStatus !== "ok" ? (
        <p className="mt-2 text-sm text-muted-foreground" role="status">
          {trStatus === "off" ? t("pulseOff") : t("pulsePartial")}
        </p>
      ) : null}

      {featured ? (
        <div className="velar-news-in mt-4 rounded-xl bg-elevated px-4 py-3 shadow-[var(--shadow-border)]">
          <a
            key={featured.id}
            href={featured.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block hover:bg-subtle"
          >
            <p className="text-pulse-kicker text-xs font-medium tracking-wide uppercase">
              {t("featured")} · {featured.tag}
            </p>
            <p className="mt-1 text-base font-medium text-pretty text-foreground">{headline(featured)}</p>
            {featured.summary ? (
              <p className="mt-2 text-sm text-pretty text-muted-foreground">{featured.summary}</p>
            ) : null}
            <p className="mt-1 flex items-center gap-2 font-mono text-xs text-muted-foreground">
              {featured.source}
              {featured.published ? ` · ${formatAgo(featured.published, t)}` : ""}
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </p>
          </a>
          <NewsSourceCredit name={featured.source} url={featured.url} />
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">
          {data == null ? t("loading") : t("noHits")}
        </p>
      )}

      {rest.length ? (
        <ul className="mt-3 divide-y divide-border">
          {rest.map((row) => (
            <li key={row.id} className="py-2.5">
              <a
                href={row.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start justify-between gap-3 hover:text-foreground"
              >
                <div className="min-w-0">
                  <p className="text-sm text-pretty text-foreground">{headline(row)}</p>
                  {row.summary ? (
                    <p className="mt-1 line-clamp-2 text-sm text-pretty text-muted-foreground">{row.summary}</p>
                  ) : null}
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                    {row.tag} · {row.source}
                    {row.published ? ` · ${formatAgo(row.published, t)}` : ""}
                  </p>
                </div>
                <ExternalLink className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </a>
              <NewsSourceCredit name={row.source} url={row.url} />
            </li>
          ))}
        </ul>
      ) : null}

      {n > 1 ? (
        <div className="mt-3 flex flex-wrap gap-1">
          {news.map((row, idx) => (
            <button
              key={row.id}
              type="button"
              aria-label={t("newsDot", { n: idx + 1 })}
              className={cn(
                "h-1.5 min-w-4 flex-1 rounded-full",
                idx === i % n ? "bg-long" : "bg-border",
              )}
              onClick={() => setI(idx)}
            />
          ))}
        </div>
      ) : null}

      {trends.length ? (
        <div className="mt-4 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs tracking-wide text-muted-foreground uppercase">{t("trends")}</span>
            {trends.map((row) => {
              const up = (row.change24h ?? 0) >= 0;
              return (
                <span
                  key={row.id}
                  className="inline-flex items-center gap-1 rounded-full bg-elevated px-2 py-1 font-mono text-xs tabular-nums shadow-[var(--shadow-border)]"
                >
                  <span className="text-foreground">{row.symbol}</span>
                  {row.change24h != null ? (
                    <span className={up ? "text-long" : "text-short"}>
                      {up ? "+" : ""}
                      {row.change24h.toFixed(1)}%
                    </span>
                  ) : row.rank != null ? (
                    <span className="text-muted-foreground">#{row.rank}</span>
                  ) : null}
                </span>
              );
            })}
          </div>
          <p data-source-credit="" className="text-xs text-muted-foreground">
            <a
              href={COINGECKO_ATTRIBUTION.href}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {COINGECKO_ATTRIBUTION.phrase}
            </a>
          </p>
        </div>
      ) : null}
    </section>
  );
}
