import { useEffect, useRef, useState } from "react";
import {
  MINE_ACTIVE_BORDER,
  MINE_CHECK_BORDER,
  MINE_STEP_MS,
  SUBSIDY_ERAS,
  formatMineBtc,
  formatMineHeight,
  mineAutoplay,
  mineLightTone,
  minePauseOnReduce,
  mineStepsVisible,
  type MineTheme,
} from "@/domain/mine-light";
import { useAppLang, useT, type CopyKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const STEPS = ["mineStep1", "mineStep2", "mineStep3", "mineStep4"] as const;
const BODIES = ["mineBody1", "mineBody2", "mineBody3", "mineBody4"] as const;
const THEMES = [
  ["how", "mineHow"],
  ["power", "minePower"],
  ["care", "mineCare"],
] as const;
const FLAGS = ["mineFlag1", "mineFlag2", "mineFlag3", "mineFlag4"] as const;
const GLOSS = [
  ["mineGBlock", "mineGBlockDef"],
  ["mineGNode", "mineGNodeDef"],
  ["mineGHash", "mineGHashDef"],
  ["mineGNonce", "mineGNonceDef"],
  ["mineGDiff", "mineGDiffDef"],
  ["mineGHalving", "mineGHalvingDef"],
  ["mineGFee", "mineGFeeDef"],
  ["mineGPool", "mineGPoolDef"],
  ["mineGMempool", "mineGMempoolDef"],
] as const;
const TONE: Record<ReturnType<typeof mineLightTone>, CopyKey> = {
  room: "mineRoom",
  thin: "mineThin",
  eats: "mineEats",
};

function SubsidyChart({ lang }: { lang: string }) {
  const t = useT();
  const rowH = 36;
  const h = 8 + SUBSIDY_ERAS.length * rowH;
  const barX = 118;
  const barMax = 112;
  const labelX = 238;
  return (
    <svg viewBox={`0 0 360 ${h}`} role="presentation" aria-hidden="true" className="block h-auto w-full max-w-[28rem]">
      {SUBSIDY_ERAS.map((era, i) => {
        const y = 6 + i * rowH;
        const barW = Math.max(8, (era.btc / 50) * barMax);
        const fill = era.mark === "now" ? MINE_ACTIVE_BORDER : era.mark === "next" ? "#efece7" : "#f7931a";
        const mark = era.mark === "now" ? t("mineNow") : era.mark === "next" ? t("mineChartNext") : "";
        return (
          <g key={era.height}>
            <text x={0} y={y + 14} fill="#1d1d1b" fontSize={13} fontWeight={700} fontFamily="Ubuntu, sans-serif">
              {era.year}
            </text>
            {mark ? (
              <text x={58} y={y + 14} fill={MINE_ACTIVE_BORDER} fontSize={11} fontWeight={700} fontFamily="Ubuntu, sans-serif">
                {mark}
              </text>
            ) : null}
            <text x={0} y={y + 28} fill="#5c6370" fontSize={11} fontFamily="Ubuntu, sans-serif">
              {formatMineHeight(era.height, lang)}
            </text>
            <rect x={barX} y={y + 8} width={barMax} height={14} rx={3} fill="#efece7" />
            <rect x={barX} y={y + 8} width={barW} height={14} rx={3} fill={fill} stroke={MINE_ACTIVE_BORDER} strokeWidth={1.5} />
            <text x={labelX} y={y + 20} fill="#1d1d1b" fontSize={12} fontWeight={700} fontFamily="Ubuntu, sans-serif">
              {t("mineChartBtc", { n: formatMineBtc(era.btc, lang) })}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function MiningBlock() {
  const t = useT();
  const lang = useAppLang();
  const [step, setStep] = useState(0);
  const [theme, setTheme] = useState<MineTheme>("how");
  const [paused, setPaused] = useState(() => {
    if (typeof window === "undefined") return false;
    return minePauseOnReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  });
  const [cents, setCents] = useState(12);
  const [flags, setFlags] = useState([false, false, false, false]);
  const warned = flags.some(Boolean);
  const stepsOn = mineStepsVisible(theme);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (minePauseOnReduce(mq.matches)) setPaused(true);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!mineAutoplay(theme, paused)) return;
    const id = window.setInterval(() => setStep((n) => (n + 1) % STEPS.length), MINE_STEP_MS);
    return () => window.clearInterval(id);
  }, [theme, paused, step]);

  const show = () => {
    const panel = panelRef.current;
    if (!panel) return;
    const box = panel.getBoundingClientRect();
    const scroller = panel.closest(".scroll-free");
    const oy = scroller instanceof HTMLElement ? getComputedStyle(scroller).overflowY : "";
    const scrolls =
      scroller instanceof HTMLElement &&
      (oy === "auto" || oy === "scroll") &&
      scroller.scrollHeight > scroller.clientHeight + 4;
    const limit = scrolls ? scroller.getBoundingClientRect().bottom : window.innerHeight;
    const topLimit = scrolls ? scroller.getBoundingClientRect().top : 0;
    if (box.bottom > limit - 28 || box.top < topLimit) {
      panel.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  };

  return (
    <div className="space-y-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div>
        <h2 id="minado-title" tabIndex={-1} className="font-display text-2xl font-medium tracking-tight text-foreground sm:text-3xl">{t("mineTitle")}</h2>
        <p className="mt-1 max-w-2xl text-base text-pretty text-muted-foreground">{t("mineLead")}</p>
      </div>
      {stepsOn ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground" aria-hidden="true">
              {t("mineStepsAria")}
            </p>
            <button
              type="button"
              className="chip chip-idle"
              aria-pressed={paused}
              onClick={() => setPaused((on) => !on)}
            >
              {paused ? t("minePlay") : t("minePause")}
            </button>
          </div>
          <div role="group" aria-label={t("mineStepsAria")} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {STEPS.map((key, i) => {
              const on = step === i;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setStep(i);
                    setTheme("how");
                    window.setTimeout(show, 0);
                  }}
                  className="mine-step rounded-md bg-card p-3 text-left"
                >
                  <span className="block text-xs text-muted-foreground">{i + 1}</span>
                  <span className="mt-1 block text-[15px] font-medium text-foreground">{t(key)}</span>
                  <span className={cn("mt-1 block text-xs font-medium text-primary", !on && "invisible")} aria-hidden={!on}>
                    {t("mineNow")}
                  </span>
                  <span className={cn("mine-dots mt-2.5 flex gap-[5px]", on && !paused && "is-live")} aria-hidden="true">
                    {Array.from({ length: 7 }, (_, n) => (
                      <i key={n} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
      <div className="chip-scroll">
      <div role="group" aria-label={t("mineThemesAria")} className="chip-row">
        {THEMES.map(([id, key]) => (
          <button
            key={id}
            type="button"
            aria-pressed={theme === id}
            onClick={() => {
              setTheme(id);
              window.setTimeout(show, 0);
            }}
            className={cn("chip", theme === id ? "chip-on" : "chip-idle")}
          >
            {t(key)}
          </button>
        ))}
      </div>
      </div>
      <div ref={panelRef} className="rounded-md bg-card p-3.5 shadow-[var(--shadow-border)] sm:p-4">
        {theme === "how" ? (
          <div className="space-y-3">
            <p className="text-base text-pretty text-foreground">{t(BODIES[step] ?? "mineBody1")}</p>
            <p className="text-base text-pretty text-foreground">{t("minePrize")}</p>
            <figure className="space-y-2">
              <figcaption className="text-sm font-medium text-foreground">{t("mineChartCap")}</figcaption>
              <div className="overflow-x-auto">
                <SubsidyChart lang={lang} />
              </div>
              <p className="text-sm text-pretty text-muted-foreground">{t("mineChartNote")}</p>
              <div className="sr-only">
              <table>
                <caption>{t("mineChartTable")}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t("mineChartYear")}</th>
                    <th scope="col">{t("mineChartHeight")}</th>
                    <th scope="col">{t("mineChartSubsidy")}</th>
                  </tr>
                </thead>
                <tbody>
                  {SUBSIDY_ERAS.map((era) => (
                    <tr key={era.height}>
                      <td>
                        {era.year}
                        {era.mark === "now" ? ` (${t("mineNow")})` : era.mark === "next" ? ` (${t("mineChartNext")})` : ""}
                      </td>
                      <td>{formatMineHeight(era.height, lang)}</td>
                      <td>{t("mineChartBtc", { n: formatMineBtc(era.btc, lang) })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </figure>
          </div>
        ) : null}
        {theme === "power" ? (
          <div className="space-y-3">
            <p className="text-base font-medium text-foreground">{t("mineCents", { n: cents })}</p>
            <input
              type="range"
              min={3}
              max={25}
              step={1}
              value={cents}
              aria-label={t("mineRangeAria")}
              aria-valuetext={t("mineCents", { n: cents })}
              onChange={(e) => setCents(Number(e.target.value))}
              className="w-full accent-[#f7931a]"
            />
            <p className="text-base text-pretty text-foreground">{t(TONE[mineLightTone(cents)], { n: cents })}</p>
            <p className="text-sm text-pretty text-muted-foreground">{t("mineNote")}</p>
          </div>
        ) : null}
        {theme === "care" ? (
          <div className="space-y-3">
            <p className="text-base text-pretty text-foreground">{t("mineCareLead")}</p>
            <div>
              {FLAGS.map((key, i) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={flags[i]}
                  onClick={() => setFlags((prev) => prev.map((on, n) => (n === i ? !on : on)))}
                  className="flex w-full items-start gap-2.5 border-t border-border py-2.5 text-left text-sm text-foreground first:border-t-0"
                >
                  <span
                    aria-hidden="true"
                    className={cn("mt-0.5 size-3.5 shrink-0 rounded-[2px]", flags[i] && "bg-primary")}
                    style={{ boxShadow: `0 0 0 2px ${flags[i] ? MINE_ACTIVE_BORDER : MINE_CHECK_BORDER}` }}
                  />
                  {t(key)}
                </button>
              ))}
            </div>
            {warned ? (
              <p role="status" className="rounded-md border-2 border-primary bg-subtle p-3 text-sm font-medium text-pretty text-foreground">
                {t("mineWarn")}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
      <details className="rounded-md bg-card p-3.5 shadow-[var(--shadow-border)] sm:p-4">
        <summary className="cursor-pointer text-sm font-medium text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931a]">
          {t("mineGlossTitle")}
        </summary>
        <dl className="mt-3 space-y-2.5">
          {GLOSS.map(([term, def]) => (
            <div key={term} id={term}>
              <dt className="text-sm font-medium text-foreground">{t(term)}</dt>
              <dd className="text-sm text-pretty text-muted-foreground">{t(def)}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}
