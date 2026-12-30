import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { tCopy } from "@/content/aprender/copy";
import { sceneById, unitsFor } from "@/content/aprender/load";
import {
  emptyPhase2,
  emptyProgress,
  markLabStop,
  markReviewDone,
  readStoredProgress,
  touchVisit,
  upsertFinding,
  writeProgress,
  type AprenderProgress,
  type Certainty,
  type DoorId,
  type LabStopId,
  type LearnMode,
  type WalletCurrency,
} from "@/domain/aprender-progress";
import type { ToyPrivate } from "@/domain/toy-keys";
import { reachedCardIds, sceneUnlocked, u1ScenesDone } from "@/domain/aprender-milestones";
import { albumPack } from "@/content/aprender/load";
import { sceneModuleId } from "@/content/aprender/deep-dive";
import { isLastSceneOfUnit, nextSceneId, sceneTitle, unitNumberOf } from "@/content/aprender/scene-nav";
import { ONBOARDING_SCREENS } from "@/content/aprender/copy";
import { labFor, labStopTitle } from "@/content/aprender/laboratorio-load";
import {
  headingIdForPlace,
  labViewFromPlace,
  placeOpensOnboarding,
  searchFromPlace,
  type AprenderPlace,
} from "@/domain/aprender-nav";
import { navigateAprender } from "@/lib/aprender-history";
import { COPY, useAppLang } from "@/lib/i18n";
import { USER_DATA_WIPED_EVENT } from "@/lib/storage-consent";
import { focusPlaceHeading } from "./aprender-url-sync";
import { useAprenderLocation } from "./use-aprender-location";
import type { AfterVerifyInfo } from "./after-verify";
import { Album21 } from "./album-21";
import { DeepDive } from "./deep-dive";
import { CuriosityDoors } from "./curiosity-doors";
import { DecisionScene } from "./decision-scene";
import { FieldNotebook } from "./field-notebook";
import { HashOnboarding } from "./hash-onboarding";
import { LabIntro } from "./lab-intro";
import { MythsDeck } from "./myths-deck";
import { U1Check } from "./u1-check";
import { UnitReading } from "./unit-reading";
import { WorkbenchSim } from "./workbench-sim";
import "./aprender.css";

const QuantumExposureLab = lazy(() => import("./quantum-exposure-lab").then((m) => ({ default: m.QuantumExposureLab })));
const LightningChannelLab = lazy(() =>
  import("./lightning-channel-lab").then((m) => ({ default: m.LightningChannelLab })),
);
const WalletSim = lazy(() => import("./wallet-sim").then((m) => ({ default: m.WalletSim })));
const LabPath = lazy(() => import("./lab-path").then((m) => ({ default: m.LabPath })));

function placeTitle(lang: ReturnType<typeof useAppLang>, place: AprenderPlace): string {
  if (place.kind === "hub") return tCopy(lang, "notebook");
  if (place.area === "lecturas") {
    if (place.paso === 1) return COPY[lang].learnWhat;
    if (place.paso === 2) return COPY[lang].navHistoria;
    if (place.paso === 3) return COPY[lang].learnMine;
    if (place.paso === 4) return COPY[lang].learnToday;
    if (place.paso === 5) return COPY[lang].learnReview;
    return COPY[lang].learnWhat;
  }
  if (place.area === "laboratorio") {
    const pack = labFor(lang);
    if (place.paso === undefined) return pack.path.mapTitle;
    if (place.paso === 0) return pack.warmup.title;
    return labStopTitle(lang, place.paso);
  }
  if (place.escena) return sceneTitle(lang, place.escena);
  if (place.mitos) return tCopy(lang, "mythsEntry");
  if (place.lab === "quantum") return tCopy(lang, "quantumEntry");
  if (place.lab === "lightning") return tCopy(lang, "lightningEntry");
  if (place.lab === "wallet") return tCopy(lang, "walletEntry");
  if (place.paso) return ONBOARDING_SCREENS[lang][place.paso - 1]?.title ?? tCopy(lang, "notebook");
  return tCopy(lang, "notebook");
}

function cuadernoPlace(extra: Partial<Extract<AprenderPlace, { area: "cuaderno" }>> = {}): AprenderPlace {
  return { kind: "area", area: "cuaderno", ...extra };
}

export function AprenderApp() {
  const lang = useAppLang();
  const pack = unitsFor(lang);
  const { place, hydrated } = useAprenderLocation();
  const [progress, setProgress] = useState<AprenderProgress>(emptyProgress);
  const [ready, setReady] = useState(false);
  const [replay, setReplay] = useState(false);
  const [toyKey, setToyKey] = useState<ToyPrivate | null>(null);
  const [live, setLive] = useState("");
  const [freshCards, setFreshCards] = useState<number[]>([]);
  const [sceneLockNote, setSceneLockNote] = useState("");
  const lastAnnounced = useRef("");

  const sceneId = place.kind === "area" && place.area === "cuaderno" ? (place.escena ?? null) : null;
  const showMyths = place.kind === "area" && place.area === "cuaderno" ? Boolean(place.mitos) : false;
  const lab = place.kind === "area" && place.area === "cuaderno" ? (place.lab ?? null) : null;
  const labView = labViewFromPlace(place);
  const cuadernoPaso = place.kind === "area" && place.area === "cuaderno" ? place.paso : undefined;
  const labOnly = place.kind === "area" && place.area === "laboratorio";

  const go = (next: AprenderPlace) => {
    navigateAprender(next);
  };

  const setLabView = (view: "map" | LabStopId) => {
    if (view === "map") go({ kind: "area", area: "laboratorio" });
    else go({ kind: "area", area: "laboratorio", paso: Number(view) as 0 | 1 | 2 | 3 | 4 });
  };

  useEffect(() => {
    const stored = readStoredProgress();
    if (stored.status === "unparseable") {
      setProgress(stored.progress);
      setReady(true);
      return;
    }
    const loaded = touchVisit(stored.progress);
    writeProgress(loaded);
    setProgress(loaded);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!lab) return;
    const id = lab === "quantum" ? "cuantica-title" : lab === "lightning" ? "lightning-lab-title" : "wallet-sim-title";
    document.getElementById(id)?.focus();
  }, [lab]);

  useEffect(() => {
    const onWiped = () => {
      setProgress(emptyProgress());
      setReplay(false);
      setToyKey(null);
      setLive("");
      go({ kind: "hub" });
    };
    window.addEventListener(USER_DATA_WIPED_EVENT, onWiped);
    return () => window.removeEventListener(USER_DATA_WIPED_EVENT, onWiped);
  }, []);

  const save = (next: AprenderProgress) => {
    const ok = writeProgress(next);
    setProgress(next);
    setLive(tCopy(lang, ok ? "progressSaved" : "progressSaveFailed"));
  };

  const scene = sceneId ? sceneById(lang, sceneId) : undefined;
  const labels = pack.ui.certainty;
  const showOnboarding = !labOnly && (!progress.onboarding.hashSeen || replay || placeOpensOnboarding(place));

  useEffect(() => {
    if (!hydrated) return;
    const key = JSON.stringify(searchFromPlace(place));
    if (key === lastAnnounced.current) return;
    const first = lastAnnounced.current === "";
    lastAnnounced.current = key;
    if (first && place.kind === "hub") return;
    const title = placeTitle(lang, place);
    setLive(title);
    const headingId = headingIdForPlace(place);
    window.setTimeout(() => {
      if (headingId) focusPlaceHeading(place);
    }, 0);
  }, [hydrated, place, lang]);
  const cards = albumPack().cards;

  const withReached = (next: AprenderProgress): AprenderProgress => ({
    ...next,
    album21: { ...next.album21, reached: reachedCardIds(next, cards) },
  });

  const reading = useMemo(() => <UnitReading lang={lang} />, [lang]);

  const openScene = (id: string) => {
    if (!sceneUnlocked(progress, id) && progress.findings.every((f) => f.sceneId !== id)) {
      setLive(tCopy(lang, "needOnboarding"));
      setSceneLockNote(tCopy(lang, "sceneLockedVisible"));
    } else {
      setSceneLockNote("");
    }
    go(cuadernoPlace({ escena: id }));
    setFreshCards([]);
  };

  const seeCard = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("album-21")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const sealScene = (
    current: AprenderProgress,
    sceneKey: string,
    result: { accuracy: boolean; perfect: boolean; certainty: Certainty },
  ) => {
    const before = new Set(reachedCardIds(current, cards));
    const reviewing = current.findings.some((f) => f.sceneId === sceneKey) && dueNow(current, sceneKey);
    const next = reviewing
      ? markReviewDone(current, sceneKey, result.accuracy, result.certainty)
      : upsertFinding(current, { sceneId: sceneKey, ...result });
    const saved = withReached(next);
    const unlocked = cards.filter((card) => saved.album21.reached.includes(card.id) && !before.has(card.id));
    setFreshCards(unlocked.map((card) => card.order));
    save(saved);
  };

  const afterFor = (id: string): AfterVerifyInfo => {
    const nextId = nextSceneId(id);
    const unitN = unitNumberOf(id);
    return {
      nextTitle: nextId ? sceneTitle(lang, nextId) : null,
      onNext: nextId
        ? () => {
            openScene(nextId);
            window.setTimeout(() => document.getElementById(`escena-title-${nextId}`)?.focus(), 0);
          }
        : undefined,
      unitFinished: isLastSceneOfUnit(id) && unitN ? tCopy(lang, "unitFinished", { n: unitN }) : null,
      cards: freshCards,
      onSeeCard: seeCard,
    };
  };

  return (
    <section
      id="cuaderno"
      className="aprender-root scroll-mt-[var(--header-offset)] space-y-6"
      aria-labelledby={labOnly ? "laboratorio-title" : "cuaderno-title"}
    >
      {labOnly ? null : (
      <header className="space-y-4">
        <h2
          id={cuadernoPaso ? `cuaderno-paso-${cuadernoPaso}-title` : "cuaderno-title"}
          tabIndex={-1}
          className="font-display text-3xl font-bold sm:text-5xl"
        >
          {cuadernoPaso === 1
            ? pack.u0.title
            : cuadernoPaso === 2
              ? pack.units[0]?.title
              : cuadernoPaso === 3
                ? pack.units[1]?.title
                : cuadernoPaso === 4
                  ? pack.units[2]?.title
                  : tCopy(lang, "notebook")}
        </h2>
        {cuadernoPaso ? null : <LabIntro
          lang={lang}
          onStart={() => {
            if (!progress.onboarding.hashSeen) {
              setLive(tCopy(lang, "needOnboarding"));
              const welcome = document.getElementById("antes-de-empezar");
              welcome?.scrollIntoView({ block: "start" });
              welcome?.querySelector<HTMLElement>("h3")?.focus();
              return;
            }
            const done0 = Boolean(progress.lab?.stops["0"]?.done);
            if (!done0) setLabView("0");
            else {
              const next = (["1", "2", "3", "4"] as const).find((id) => !progress.lab?.stops[id]?.done) ?? "1";
              setLabView(next);
            }
          }}
          onMap={() => {
            setLabView("map");
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            document.getElementById("laboratorio")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
            document.getElementById("laboratorio-title")?.focus();
          }}
        />}
        <noscript>
          <p className="ap-muted text-sm">{tCopy(lang, "noJsNote")}</p>
        </noscript>
        {progress.onboarding.hashSeen ? (
          <button
            type="button"
            className="ap-btn"
            onClick={() => {
              setReplay(true);
              go(cuadernoPlace({ paso: 1 }));
            }}
          >
            {tCopy(lang, "reopenOnboarding")}
          </button>
        ) : null}
      </header>
      )}

      <p className="sr-only" aria-live="polite">
        {live}
      </p>

      <HashOnboarding
        lang={lang}
        open={showOnboarding}
        replay={(replay || placeOpensOnboarding(place)) && progress.onboarding.hashSeen}
        step={undefined}
        onComplete={() => {
          const next = withReached({
            ...progress,
            onboarding: { hashSeen: true, hashSeenAt: new Date().toISOString() },
          });
          save(next);
          setReplay(false);
          setLive(tCopy(lang, "hashSeenLive"));
          go({ kind: "hub" });
        }}
        onClose={() => {
          setReplay(false);
          go({ kind: "hub" });
        }}
      />

      {!labOnly && !progress.onboarding.hashSeen ? <p className="ap-warn rounded-md p-3">{tCopy(lang, "needOnboarding")}</p> : null}

      {ready && labOnly ? (
        <Suspense fallback={<p role="status">{tCopy(lang, "labLoading")}</p>}>
          <LabPath
            lang={lang}
            progress={progress}
            view={labView}
            toyKey={toyKey}
            onView={setLabView}
            onMark={(stop) => save(markLabStop(progress, stop))}
            onToyKey={setToyKey}
            onSealScene={(sceneKey, result) => sealScene(progress, sceneKey, result)}
            onCurrency={(currency) =>
              save({
                ...progress,
                phase2: {
                  ...(progress.phase2 ?? emptyPhase2()),
                  wallet: { ...(progress.phase2?.wallet ?? emptyPhase2().wallet), currency },
                },
              })
            }
            onTried={(kind, id) => {
              const wallet = progress.phase2?.wallet ?? emptyPhase2().wallet;
              const key = kind === "onchain" ? "onchainTried" : "lightningTried";
              const list = wallet[key].includes(id) ? wallet[key] : [...wallet[key], id];
              save({
                ...progress,
                phase2: {
                  ...(progress.phase2 ?? emptyPhase2()),
                  wallet: { ...wallet, [key]: list },
                },
              });
            }}
            onQuestion={(id, choice, correct) =>
              save({
                ...progress,
                phase2: {
                  ...(progress.phase2 ?? emptyPhase2()),
                  wallet: {
                    ...(progress.phase2?.wallet ?? emptyPhase2().wallet),
                    questions: {
                      ...(progress.phase2?.wallet.questions ?? {}),
                      [id]: { choice, correct, at: new Date().toISOString() },
                    },
                  },
                },
              })
            }
            onLightningSealed={(sceneId, choice, accuracy, certainty) =>
              save({
                ...progress,
                phase2: {
                  ...(progress.phase2 ?? emptyPhase2()),
                  lightning: {
                    ...(progress.phase2?.lightning ?? {}),
                    [sceneId]: { choice, certainty, accuracy, at: new Date().toISOString() },
                  },
                },
              })
            }
          />
        </Suspense>
      ) : null}

      {labOnly ? null : <CuriosityDoors
        lang={lang}
        unlocked={progress.onboarding.hashSeen}
        mode={progress.mode}
        door={progress.preferredDoor}
        onMode={(mode: LearnMode) => save({ ...progress, mode })}
        onDoor={(door: DoorId) => save({ ...progress, preferredDoor: door })}
        onSkip={() =>
          save(
            withReached({
              ...progress,
              u0: { done: true, skipped: true, score: null },
            }),
          )
        }
        onPlacement={(score) =>
          save(
            withReached({
              ...progress,
              u0: { done: true, skipped: false, score },
            }),
          )
        }
        onOpenScene={openScene}
      />}

      {ready && !labOnly ? (
        <FieldNotebook
          lang={lang}
          progress={progress}
          onImport={(next) => save(touchVisit(next))}
          onWipe={() => {
            setProgress(emptyProgress());
            setReplay(false);
            setToyKey(null);
            go({ kind: "hub" });
          }}
          onOpenScene={openScene}
          onOpenMyths={() => {
            go(cuadernoPlace({ mitos: true }));
          }}
          onOpenQuantum={() => {
            go(cuadernoPlace({ lab: "quantum" }));
          }}
          onOpenLightning={() => {
            go(cuadernoPlace({ lab: "lightning" }));
          }}
          onOpenWallet={() => {
            go(cuadernoPlace({ lab: "wallet" }));
          }}
          onOpenLab={() => {
            setLabView("map");
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            document.getElementById("laboratorio")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
          }}
          onOpenAlbum={() => {
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            document.getElementById("album-21")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
          }}
          onReview={(id) => {
            go(cuadernoPlace({ escena: id }));
          }}
        />
      ) : null}

      {sceneLockNote ? (
        <p className="ap-warn rounded-md p-3" role="status">
          {sceneLockNote}
        </p>
      ) : null}

      {scene && progress.u0.done ? (
        <article className="ap-card space-y-3" id={`escena-${scene.id}`}>
          <h3 id={`escena-title-${scene.id}`} tabIndex={-1} className="font-display text-lg font-bold">
            {scene.title}
          </h3>
          <p className="ap-muted">{tCopy(lang, "minutes", { n: scene.minutes })}</p>
          {scene.interactive.type === "decision_clues" ? (
            <DecisionScene
              key={scene.id}
              lang={lang}
              scene={scene as typeof scene & { interactive: { type: "decision_clues"; items: { id: string; text: string; isTarget: boolean; why: string }[] } }}
              labels={labels}
              mode={progress.mode}
              onSealed={(result) => sealScene(progress, scene.id, result)}
              after={afterFor(scene.id)}
            />
          ) : (
            <WorkbenchSim
              key={scene.id}
              lang={lang}
              scene={
                scene as typeof scene & {
                  interactive: {
                    type: "workbench_options";
                    options: { id: string; label: string; effect: string; isCorrect: boolean; why: string }[];
                  };
                }
              }
              labels={labels}
              fakeNotice={pack.ui.fakeDataNotice}
              mode={progress.mode}
              onSealed={(result) => sealScene(progress, scene.id, result)}
              after={afterFor(scene.id)}
            />
          )}
          {sceneModuleId(scene.id) ? <DeepDive lang={lang} moduleId={sceneModuleId(scene.id)!} /> : null}
        </article>
      ) : null}

      {progress.u0.done && u1ScenesDone(progress) ? (
        <U1Check
          lang={lang}
          alreadyPassed={Boolean(progress.u1Check?.passed)}
          alreadyScore={progress.u1Check?.score}
          onDone={(score, passed) => {
            const before = new Set(reachedCardIds(progress, cards));
            const saved = withReached({ ...progress, u1Check: { passed, score } });
            const unlocked = cards.filter((card) => saved.album21.reached.includes(card.id) && !before.has(card.id));
            setFreshCards(unlocked.map((card) => card.order));
            save(saved);
          }}
          onOpenScene={openScene}
        />
      ) : null}

      {showMyths ? (
        <MythsDeck
          lang={lang}
          labels={labels}
          onAnswered={(id, verdict, certainty: Certainty) =>
            save({
              ...progress,
              myths: { ...progress.myths, [id]: { verdict, certainty, at: new Date().toISOString() } },
            })
          }
        />
      ) : null}

      {lab === "quantum" ? (
        <Suspense fallback={<p role="status">{tCopy(lang, "labLoading")}</p>}>
        <QuantumExposureLab
          lang={lang}
          labels={labels}
          mode={progress.mode}
          onSealed={(sceneId, choice, accuracy, certainty) =>
            save({
              ...progress,
              phase2: {
                ...(progress.phase2 ?? emptyPhase2()),
                quantum: {
                  ...(progress.phase2?.quantum ?? {}),
                  [sceneId]: { choice, certainty, accuracy, at: new Date().toISOString() },
                },
              },
            })
          }
        />
        </Suspense>
      ) : null}

      {lab === "lightning" ? (
        <Suspense fallback={<p role="status">{tCopy(lang, "labLoading")}</p>}>
        <LightningChannelLab
          lang={lang}
          labels={labels}
          mode={progress.mode}
          onSealed={(sceneId, choice, accuracy, certainty) =>
            save({
              ...progress,
              phase2: {
                ...(progress.phase2 ?? emptyPhase2()),
                lightning: {
                  ...(progress.phase2?.lightning ?? {}),
                  [sceneId]: { choice, certainty, accuracy, at: new Date().toISOString() },
                },
              },
            })
          }
        />
        </Suspense>
      ) : null}

      {lab === "wallet" ? (
        <Suspense fallback={<p role="status">{tCopy(lang, "labLoading")}</p>}>
        <WalletSim
          lang={lang}
          currency={(progress.phase2?.wallet.currency ?? "UYU") as WalletCurrency}
          certaintyLabels={labels}
          onCurrency={(currency) =>
            save({
              ...progress,
              phase2: {
                ...(progress.phase2 ?? emptyPhase2()),
                wallet: { ...(progress.phase2?.wallet ?? emptyPhase2().wallet), currency },
              },
            })
          }
          onTried={(kind, id) => {
            const wallet = progress.phase2?.wallet ?? emptyPhase2().wallet;
            const key = kind === "onchain" ? "onchainTried" : "lightningTried";
            const list = wallet[key].includes(id) ? wallet[key] : [...wallet[key], id];
            save({
              ...progress,
              phase2: {
                ...(progress.phase2 ?? emptyPhase2()),
                wallet: { ...wallet, [key]: list },
              },
            });
          }}
          onQuestion={(id, choice, correct) =>
            save({
              ...progress,
              phase2: {
                ...(progress.phase2 ?? emptyPhase2()),
                wallet: {
                  ...(progress.phase2?.wallet ?? emptyPhase2().wallet),
                  questions: {
                    ...(progress.phase2?.wallet.questions ?? {}),
                    [id]: { choice, correct, at: new Date().toISOString() },
                  },
                },
              },
            })
          }
        />
        </Suspense>
      ) : null}

      {labOnly ? null : <Album21
        lang={lang}
        progress={progress}
        onSeal={(cardId) =>
          save(
            withReached({
              ...progress,
              album21: {
                ...progress.album21,
                sealed: progress.album21.sealed.includes(cardId)
                  ? progress.album21.sealed
                  : [...progress.album21.sealed, cardId],
              },
            }),
          )
        }
        onDownload={(row) =>
          save({
            ...progress,
            album21: { ...progress.album21, downloads: [...progress.album21.downloads, row] },
          })
        }
        onNick={(nick) => save({ ...progress, album21: { ...progress.album21, finale: { nick } } })}
      />}

      {labOnly ? null : (
      <section className="space-y-3" aria-labelledby="lectura-unidades">
        <h3 id="lectura-unidades" className="font-display text-lg font-bold">
          {tCopy(lang, "calmRead")}
        </h3>
        {reading}
      </section>
      )}
    </section>
  );
}

function dueNow(progress: AprenderProgress, sceneId: string) {
  const finding = progress.findings.find((f) => f.sceneId === sceneId);
  if (!finding) return false;
  return Date.parse(finding.nextReviewAt) <= Date.now();
}
