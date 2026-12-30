import { lazy, Suspense, useEffect, useState } from "react";
import { tCopy } from "@/content/aprender/copy";
import { labFill, labFor, labStopTitle } from "@/content/aprender/laboratorio-load";
import { unitsFor } from "@/content/aprender/load";
import {
  labStopsDone,
  type AprenderProgress,
  type Certainty,
  type LabStopId,
  type WalletCurrency,
} from "@/domain/aprender-progress";
import type { ToyPrivate } from "@/domain/toy-keys";
import type { AppLang } from "@/lib/locale";
import { LabSeal } from "./lab-intro";

const PieceMatchLab = lazy(() => import("./piece-match-lab").then((m) => ({ default: m.PieceMatchLab })));
const ToyKeyLab = lazy(() => import("./toy-key-lab").then((m) => ({ default: m.ToyKeyLab })));
const BackupStop = lazy(() => import("./backup-stop").then((m) => ({ default: m.BackupStop })));
const WalletMindStop = lazy(() => import("./wallet-mind-stop").then((m) => ({ default: m.WalletMindStop })));
const WalletSim = lazy(() => import("./wallet-sim").then((m) => ({ default: m.WalletSim })));
const LightningChannelLab = lazy(() =>
  import("./lightning-channel-lab").then((m) => ({ default: m.LightningChannelLab })),
);

export type LabView = "map" | LabStopId;

export function LabPath({
  lang,
  progress,
  view,
  toyKey,
  onView,
  onMark,
  onToyKey,
  onSealScene,
  onCurrency,
  onTried,
  onQuestion,
  onLightningSealed,
}: {
  lang: AppLang;
  progress: AprenderProgress;
  view: LabView;
  toyKey: ToyPrivate | null;
  onView: (view: LabView) => void;
  onMark: (stop: LabStopId) => void;
  onToyKey: (key: ToyPrivate) => void;
  onSealScene: (sceneId: string, result: { accuracy: boolean; perfect: boolean; certainty: Certainty }) => void;
  onCurrency: (currency: WalletCurrency) => void;
  onTried: (kind: "onchain" | "lightning", id: string) => void;
  onQuestion: (id: string, choice: number, correct: boolean) => void;
  onLightningSealed: (sceneId: string, choice: string, accuracy: boolean, certainty: Certainty) => void;
}) {
  const pack = labFor(lang);
  const labels = unitsFor(lang).ui.certainty;
  const doneCount = labStopsDone(progress.lab);
  const [showLightning, setShowLightning] = useState(false);
  const [walletChecked, setWalletChecked] = useState<string[]>([]);

  useEffect(() => {
    if (view === "map") {
      document.getElementById("laboratorio-title")?.focus();
      return;
    }
    document.getElementById(`parada-${view}-title`)?.focus();
  }, [view]);

  const stopDone = (id: LabStopId) => Boolean(progress.lab?.stops[id]?.done);

  const nextUnfinished = (from: 1 | 2 | 3 | 4): 1 | 2 | 3 | 4 | null => {
    for (let n = from; n <= 4; n++) {
      if (!stopDone(String(n) as LabStopId)) return n as 1 | 2 | 3 | 4;
    }
    for (let n = 1; n < from; n++) {
      if (!stopDone(String(n) as LabStopId)) return n as 1 | 2 | 3 | 4;
    }
    return null;
  };

  const afterStop = (n: 1 | 2 | 3 | 4) => {
    const next = nextUnfinished(n === 4 ? 1 : ((n + 1) as 1 | 2 | 3 | 4));
    const allDone = doneCount >= 4 || (stopDone(String(n) as LabStopId) && next === null);
    return (
      <div className="flex flex-wrap gap-2">
        {allDone || next === null ? (
          <button type="button" className="ap-btn ap-btn-primary" onClick={() => onView("map")}>
            {pack.path.backToMap}
          </button>
        ) : (
          <button
            type="button"
            className="ap-btn ap-btn-primary"
            onClick={() => onView(String(next) as LabStopId)}
          >
            {labFill(pack.path.nextStop, { title: labStopTitle(lang, next) })}
          </button>
        )}
        <button type="button" className="ap-btn" onClick={() => onView("map")}>
          {pack.path.backToMap}
        </button>
      </div>
    );
  };

  if (view !== "map") {
    const n = Number(view);
    return (
      <div className="space-y-3" id="laboratorio">
        {n >= 1 ? <p className="font-medium">{labFill(pack.path.stopOf, { n })}</p> : null}
        <button type="button" className="ap-btn" onClick={() => onView("map")}>
          {pack.path.backToMap}
        </button>
        <Suspense fallback={<p role="status">{tCopy(lang, "labLoading")}</p>}>
          {view === "0" ? (
            <PieceMatchLab
              lang={lang}
              onDone={() => onMark("0")}
              onSkip={() => onView("1")}
              onGoLab={() => onView("1")}
            />
          ) : null}
          {view === "1" ? (
            <>
              <ToyKeyLab lang={lang} onToyKey={onToyKey} onDone={() => onMark("1")} />
              {stopDone("1") ? afterStop(1) : null}
            </>
          ) : null}
          {view === "2" ? (
            <>
              <BackupStop lang={lang} progress={progress} onSealScene={onSealScene} onDone={() => onMark("2")} />
              {stopDone("2") ? afterStop(2) : null}
            </>
          ) : null}
          {view === "3" ? (
            <>
              <WalletMindStop
                lang={lang}
                progress={progress}
                toyKey={toyKey}
                currency={(progress.phase2?.wallet.currency ?? "UYU") as WalletCurrency}
                onCurrency={onCurrency}
                onSealScene={onSealScene}
                onDone={() => onMark("3")}
              />
              {stopDone("3") ? afterStop(3) : null}
            </>
          ) : null}
          {view === "4" ? (
            <section className="ap-card space-y-4" id="parada-4" aria-labelledby="parada-4-title">
              <LabSeal text={pack.intro.seal} />
              <h3 id="parada-4-title" tabIndex={-1} className="font-display text-lg font-bold">
                {pack.stop4.title}
              </h3>
              <p className="ap-measure">{pack.stop4.lead}</p>
              <WalletSim
                lang={lang}
                currency={(progress.phase2?.wallet.currency ?? "UYU") as WalletCurrency}
                certaintyLabels={labels}
                onCurrency={onCurrency}
                onTried={onTried}
                onQuestion={(id, choice, correct) => {
                  onQuestion(id, choice, correct);
                  setWalletChecked((cur) => {
                    const next = cur.includes(id) ? cur : [...cur, id];
                    if (next.length >= 2) onMark("4");
                    return next;
                  });
                }}
              />
              <button type="button" className="ap-btn" onClick={() => setShowLightning((v) => !v)}>
                {pack.stop4.optionalLightning}
              </button>
              {showLightning ? (
                <LightningChannelLab
                  lang={lang}
                  labels={labels}
                  mode={progress.mode}
                  onSealed={onLightningSealed}
                />
              ) : null}
              <p className="ap-measure">{pack.stop4.reveal}</p>
              {(stopDone("4") || walletChecked.length >= 2) && labStopsDone(progress.lab) >= 4 ? (
                <div className="space-y-2">
                  <h4 className="font-bold">{pack.stop4.finishTitle}</h4>
                  <p>{pack.stop4.finishText}</p>
                </div>
              ) : null}
              {afterStop(4)}
            </section>
          ) : null}
        </Suspense>
      </div>
    );
  }

  return (
    <section className="ap-card space-y-4" id="laboratorio" aria-labelledby="laboratorio-title">
      <LabSeal text={pack.intro.seal} />
      <h3 id="laboratorio-title" tabIndex={-1} className="font-display text-lg font-bold">
        {pack.path.mapTitle}
      </h3>
      <p className="ap-measure">{pack.path.mapLead}</p>
      <p aria-live="polite">{labFill(pack.path.progress, { n: doneCount })}</p>
      <article className="rounded-md border border-[#8a847c] p-3 space-y-2">
        <h4 className="font-bold">{pack.path.warmupLabel}</h4>
        <p>{pack.path.warmupLead}</p>
        <p>
          {stopDone("0") ? `✓ ${pack.path.statusDone}` : `○ ${pack.path.statusTodo}`}
        </p>
        <button
          type="button"
          className="ap-btn"
          aria-label={`${pack.path.open}: ${pack.path.warmupLabel}`}
          onClick={() => onView("0")}
        >
          {pack.path.open}
        </button>
      </article>
      <ol className="space-y-3">
        {([1, 2, 3, 4] as const).map((n) => {
          const id = String(n) as LabStopId;
          const game = pack.intro.games.find((row) => row.n === n);
          return (
            <li key={n} className="rounded-md border border-[#8a847c] p-3 space-y-2">
              <h4 className="font-bold">
                {n}. {labStopTitle(lang, n)}
              </h4>
              <p>{game?.description}</p>
              <p>{stopDone(id) ? `✓ ${pack.path.statusDone}` : `○ ${pack.path.statusTodo}`}</p>
              <button
                type="button"
                className="ap-btn"
                aria-label={`${pack.path.open}: ${labStopTitle(lang, n)}`}
                onClick={() => onView(id)}
              >
                {pack.path.open}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
