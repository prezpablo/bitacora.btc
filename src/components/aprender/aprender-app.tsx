import { useEffect, useMemo, useState } from "react";
import { tCopy } from "@/content/aprender/copy";
import { sceneById, unitsFor } from "@/content/aprender/load";
import {
  emptyProgress,
  markReviewDone,
  readProgress,
  touchVisit,
  upsertFinding,
  writeProgress,
  type AprenderProgress,
  type Certainty,
  type DoorId,
  type LearnMode,
} from "@/domain/aprender-progress";
import { reachedCardIds, sceneUnlocked, u1ScenesDone } from "@/domain/aprender-milestones";
import { albumPack } from "@/content/aprender/load";
import { useAppLang } from "@/lib/i18n";
import { USER_DATA_WIPED_EVENT } from "@/lib/storage-consent";
import { Album21 } from "./album-21";
import { CuriosityDoors } from "./curiosity-doors";
import { DecisionScene } from "./decision-scene";
import { FieldNotebook } from "./field-notebook";
import { HashOnboarding } from "./hash-onboarding";
import { MythsDeck } from "./myths-deck";
import { U1Check } from "./u1-check";
import { UnitReading } from "./unit-reading";
import { WorkbenchSim } from "./workbench-sim";
import "./aprender.css";

function persist(next: AprenderProgress) {
  writeProgress(next);
  return next;
}

export function AprenderApp() {
  const lang = useAppLang();
  const pack = unitsFor(lang);
  const [progress, setProgress] = useState<AprenderProgress>(emptyProgress);
  const [ready, setReady] = useState(false);
  const [replay, setReplay] = useState(false);
  const [sceneId, setSceneId] = useState<string | null>(null);
  const [showMyths, setShowMyths] = useState(false);
  const [live, setLive] = useState("");

  useEffect(() => {
    const loaded = touchVisit(readProgress());
    writeProgress(loaded);
    setProgress(loaded);
    setReady(true);
  }, []);

  useEffect(() => {
    const onWiped = () => {
      setProgress(emptyProgress());
      setReplay(false);
      setSceneId(null);
      setShowMyths(false);
      setLive("");
    };
    window.addEventListener(USER_DATA_WIPED_EVENT, onWiped);
    return () => window.removeEventListener(USER_DATA_WIPED_EVENT, onWiped);
  }, []);

  const save = (next: AprenderProgress) => {
    setProgress(persist(next));
    setLive(tCopy(lang, "progressSaved"));
  };

  const scene = sceneId ? sceneById(lang, sceneId) : undefined;
  const labels = pack.ui.certainty;
  const showOnboarding = !progress.onboarding.hashSeen || replay;
  const cards = albumPack().cards;

  const withReached = (next: AprenderProgress): AprenderProgress => ({
    ...next,
    album21: { ...next.album21, reached: reachedCardIds(next, cards) },
  });

  const reading = useMemo(() => <UnitReading lang={lang} />, [lang]);

  return (
    <section
      id="cuaderno"
      className="aprender-root scroll-mt-[var(--header-offset)] space-y-6"
      aria-labelledby="cuaderno-title"
    >
      <header className="space-y-2">
        <p className="text-sm font-bold text-[#9a5600]">{tCopy(lang, "kicker")}</p>
        <h2 id="cuaderno-title" className="font-display text-2xl font-bold">
          {tCopy(lang, "notebook")}
        </h2>
        <p className="ap-measure">{tCopy(lang, "lead")}</p>
        <noscript>
          <p className="ap-muted text-sm">{tCopy(lang, "noJsNote")}</p>
        </noscript>
        {progress.onboarding.hashSeen ? (
          <button type="button" className="ap-btn" onClick={() => setReplay(true)}>
            {tCopy(lang, "reopenOnboarding")}
          </button>
        ) : null}
      </header>

      <p className="sr-only" aria-live="polite">
        {live}
      </p>

      <HashOnboarding
        lang={lang}
        open={showOnboarding}
        replay={replay && progress.onboarding.hashSeen}
        onComplete={() => {
          const next = withReached({
            ...progress,
            onboarding: { hashSeen: true, hashSeenAt: new Date().toISOString() },
          });
          save(next);
          setReplay(false);
          setLive(tCopy(lang, "hashSeenLive"));
        }}
        onClose={() => setReplay(false)}
      />

      {!progress.onboarding.hashSeen ? <p className="ap-warn rounded-md p-3">{tCopy(lang, "needOnboarding")}</p> : null}

      <CuriosityDoors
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
      />

      {ready ? (
        <FieldNotebook
          lang={lang}
          progress={progress}
          onImport={(next) => save(touchVisit(next))}
          onWipe={() => {
            setProgress(emptyProgress());
            setReplay(false);
            setSceneId(null);
            setShowMyths(false);
          }}
          onOpenScene={(id) => {
            if (!sceneUnlocked(progress, id) && progress.findings.every((f) => f.sceneId !== id)) {
              setLive(tCopy(lang, "needOnboarding"));
            }
            setSceneId(id);
            setShowMyths(false);
          }}
          onOpenMyths={() => {
            setShowMyths(true);
            setSceneId(null);
          }}
          onOpenAlbum={() => {
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            document.getElementById("album-21")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
          }}
          onReview={(id) => setSceneId(id)}
        />
      ) : null}

      {scene && progress.u0.done ? (
        <article className="ap-card space-y-3" id={`escena-${scene.id}`}>
          <h3 className="font-display text-lg font-bold">{scene.title}</h3>
          <p className="ap-muted">{tCopy(lang, "minutes", { n: scene.minutes })}</p>
          {scene.interactive.type === "decision_clues" ? (
            <DecisionScene
              lang={lang}
              scene={scene as typeof scene & { interactive: { type: "decision_clues"; items: { id: string; text: string; isTarget: boolean; why: string }[] } }}
              labels={labels}
              mode={progress.mode}
              onSealed={(result) => {
                const reviewing = progress.findings.some((f) => f.sceneId === scene.id) && dueNow(progress, scene.id);
                const next = reviewing
                  ? markReviewDone(progress, scene.id, result.accuracy, result.certainty)
                  : upsertFinding(progress, { sceneId: scene.id, ...result });
                save(withReached(next));
              }}
            />
          ) : (
            <WorkbenchSim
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
              onSealed={(result) => {
                const reviewing = progress.findings.some((f) => f.sceneId === scene.id) && dueNow(progress, scene.id);
                const next = reviewing
                  ? markReviewDone(progress, scene.id, result.accuracy, result.certainty)
                  : upsertFinding(progress, { sceneId: scene.id, ...result });
                save(withReached(next));
              }}
            />
          )}
        </article>
      ) : null}

      {progress.u0.done && u1ScenesDone(progress) && !progress.u1Check?.passed ? (
        <U1Check
          lang={lang}
          onDone={(score, passed) => save(withReached({ ...progress, u1Check: { passed, score } }))}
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

      <Album21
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
      />

      <section className="space-y-3" aria-labelledby="lectura-unidades">
        <h3 id="lectura-unidades" className="font-display text-lg font-bold">
          {tCopy(lang, "calmRead")}
        </h3>
        {reading}
      </section>
    </section>
  );
}

function dueNow(progress: AprenderProgress, sceneId: string) {
  const finding = progress.findings.find((f) => f.sceneId === sceneId);
  if (!finding) return false;
  return Date.parse(finding.nextReviewAt) <= Date.now();
}
