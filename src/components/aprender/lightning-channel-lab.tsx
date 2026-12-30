import { useEffect, useState } from "react";
import { tCopy } from "@/content/aprender/copy";
import { modulesFor } from "@/content/aprender/modules-load";
import { formatSats } from "@/domain/aprender-fx";
import type { Certainty } from "@/domain/aprender-progress";
import { CHANNEL_CAPACITY_SATS, INITIAL_OUTBOUND_SATS } from "@/domain/wallet-sim";
import type { AppLang } from "@/lib/locale";
import { DeepDive } from "./deep-dive";
import { ExampleNotice } from "./example-notice";
import { LabChoice } from "./lab-choice";
import type { AfterVerifyInfo } from "./after-verify";

const STEPS = ["open", "update", "route", "close"] as const;
type Step = (typeof STEPS)[number];

export function LightningChannelLab({
  lang,
  labels,
  mode,
  onSealed,
}: {
  lang: AppLang;
  labels: { sure: string; hunch: string; try: string };
  mode: "step" | "calm";
  onSealed: (sceneId: string, choice: string, accuracy: boolean, certainty: Certainty) => void;
}) {
  const pack = modulesFor(lang);
  const lab = pack.modules.lightningChannelLab;
  const [i, setI] = useState(0);
  const [life, setLife] = useState<Step>("open");
  const [shifted, setShifted] = useState(false);
  const [routeFail, setRouteFail] = useState(false);
  const scene = lab.scenes[i]!;
  const next = lab.scenes[i + 1];
  const after: AfterVerifyInfo = {
    nextTitle: next?.title ?? null,
    onNext: next
      ? () => {
          setI((n) => n + 1);
          setRouteFail(false);
        }
      : undefined,
  };
  useEffect(() => {
    document.getElementById("lightning-lab-title")?.focus();
  }, []);
  const outbound = shifted ? INITIAL_OUTBOUND_SATS - 15_000 : INITIAL_OUTBOUND_SATS;
  const inbound = CHANNEL_CAPACITY_SATS - outbound;
  const outboundPct = Math.round((outbound / CHANNEL_CAPACITY_SATS) * 100);

  const stepLabel: Record<Step, string> = {
    open: tCopy(lang, "lnOpen"),
    update: tCopy(lang, "lnUpdate"),
    route: tCopy(lang, "lnRoute"),
    close: tCopy(lang, "lnClose"),
  };
  const stepLead: Record<Step, string> = {
    open: tCopy(lang, "lnOpenLead"),
    update: tCopy(lang, "lnUpdateLead"),
    route: tCopy(lang, "lnRouteLead"),
    close: tCopy(lang, "lnCloseLead"),
  };

  return (
    <section className="ap-card space-y-4" id="lightning-lab" aria-labelledby="lightning-lab-title">
      <h3 id="lightning-lab-title" tabIndex={-1} className="font-display text-lg font-bold">
        {lab.title}
      </h3>
      <p className="ap-measure">{lab.objective}</p>
      <ExampleNotice lang={lang} />

      {scene.id === "ln-s1-canal" ? (
        <div className="space-y-3">
          <p className="font-medium">{tCopy(lang, "lnLifecycle")}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={tCopy(lang, "lnLifecycle")}>
            {STEPS.map((step) => (
              <button
                key={step}
                type="button"
                className="ap-btn"
                aria-pressed={life === step}
                onClick={() => setLife(step)}
              >
                {life === step ? <span aria-hidden="true">✓ </span> : null}
                {stepLabel[step]}
              </button>
            ))}
          </div>
          <p className="ap-measure" aria-live="polite">
            {stepLead[life]}
          </p>
        </div>
      ) : null}

      {scene.id === "ln-s2-liquidez" ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="ap-btn" aria-pressed={!shifted} onClick={() => setShifted(false)}>
              {!shifted ? <span aria-hidden="true">✓ </span> : null}
              {tCopy(lang, "lnBefore")}
            </button>
            <button type="button" className="ap-btn" aria-pressed={shifted} onClick={() => setShifted(true)}>
              {shifted ? <span aria-hidden="true">✓ </span> : null}
              {tCopy(lang, "lnAfter")} (−{formatSats(15_000, lang)} sats)
            </button>
            <button type="button" className="ap-btn ap-btn-primary" onClick={() => setShifted(true)}>
              {tCopy(lang, "lnSendExample")}
            </button>
          </div>
          <div
            className={`ap-channel ${shifted ? "is-shifted" : ""}`}
            role="img"
            aria-label={`${tCopy(lang, "lnYou")}: ${formatSats(outbound, lang)} sats. ${tCopy(lang, "lnMerchant")}: ${formatSats(inbound, lang)} sats.`}
          >
            <span className="ap-channel-out" style={{ width: `${outboundPct}%` }} />
            <span className="ap-channel-in" style={{ width: `${100 - outboundPct}%` }} />
          </div>
          <p>
            {tCopy(lang, "lnYou")}: {formatSats(outbound, lang)} sats · {tCopy(lang, "lnMerchant")}:{" "}
            {formatSats(inbound, lang)} sats · {tCopy(lang, "lnCapacity")}: {formatSats(CHANNEL_CAPACITY_SATS, lang)} sats
          </p>
          <p className="ap-measure text-sm">{tCopy(lang, "lnReserve")}</p>
        </div>
      ) : null}

      {scene.id === "ln-s3-ruteo" ? (
        <div className="space-y-3">
          <ol className="ap-hops" aria-label={tCopy(lang, "routeAria")}>
            <li>{tCopy(lang, "lnYou")}</li>
            <li>{tCopy(lang, "lnNodeA")}</li>
            <li data-state={routeFail ? "failed" : undefined}>
              {tCopy(lang, "lnBridge")}
              {routeFail ? ` · ✕ ${tCopy(lang, "hopNoLiquidity")}` : null}
            </li>
            <li data-state={routeFail ? "unsent" : undefined}>
              {tCopy(lang, "lnMerchant")}
              {routeFail ? ` · ${tCopy(lang, "hopNotSent")}` : null}
            </li>
          </ol>
          <button
            type="button"
            className="ap-btn"
            onClick={() => setRouteFail(true)}
          >
            {tCopy(lang, "lnSimulateFail")}
          </button>
          {routeFail ? (
            <div className="ap-fail space-y-2 rounded-md p-3" aria-live="polite">
              <p className="ap-fail-title">
                <span aria-hidden="true">✕ </span>
                <strong>{tCopy(lang, "walletFailedLocal")}</strong>
              </p>
              <p>
                {tCopy(lang, "walletFailed")} {pack.modules.walletSim.noLiquidityCase.explanation}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      <p className="ap-muted text-sm">{tCopy(lang, "labSceneOf", { n: i + 1, total: lab.scenes.length })}</p>
      <h4 className="font-display text-base font-bold">{scene.title}</h4>
      <p className="ap-muted text-sm">{tCopy(lang, "minutes", { n: scene.minutes })}</p>
      <LabChoice
        key={scene.id}
        lang={lang}
        scene={scene}
        labels={labels}
        mode={mode}
        onSealed={(result) => onSealed(scene.id, result.choice, result.accuracy, result.certainty)}
        after={after}
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="ap-btn"
          aria-disabled={i === 0}
          onClick={() => {
            if (i === 0) return;
            setI((n) => Math.max(0, n - 1));
            setRouteFail(false);
          }}
        >
          {tCopy(lang, "prev")}
        </button>
        <button
          type="button"
          className="ap-btn"
          aria-disabled={i === lab.scenes.length - 1}
          onClick={() => {
            if (i === lab.scenes.length - 1) return;
            setI((n) => Math.min(lab.scenes.length - 1, n + 1));
            setRouteFail(false);
          }}
        >
          {tCopy(lang, "next")}
        </button>
      </div>
      <DeepDive lang={lang} moduleId="lightning" />
    </section>
  );
}
