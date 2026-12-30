import { useMemo, useState } from "react";
import { choiceMatches, shuffleStable } from "@/domain/aprender-checks";
import { tCopy } from "@/content/aprender/copy";
import { unitsFor } from "@/content/aprender/load";
import { DOOR_START, sceneTitle } from "@/content/aprender/scene-nav";
import type { DoorId, LearnMode } from "@/domain/aprender-progress";
import type { AppLang } from "@/lib/locale";

const DOORS: DoorId[] = ["cuidar", "dinero", "dentro"];

export function CuriosityDoors({
  lang,
  unlocked,
  mode,
  door,
  onMode,
  onDoor,
  onSkip,
  onPlacement,
  onOpenScene,
  quizOnly = false,
}: {
  lang: AppLang;
  unlocked: boolean;
  mode: LearnMode;
  door: DoorId | null;
  onMode: (mode: LearnMode) => void;
  onDoor: (door: DoorId) => void;
  onSkip: () => void;
  onPlacement: (score: number) => void;
  onOpenScene: (id: string) => void;
  quizOnly?: boolean;
}) {
  const pack = unitsFor(lang);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [why, setWhy] = useState("");
  const [checked, setChecked] = useState(false);
  const shuffled = useMemo(
    () =>
      pack.u0.questions.map((q) => ({
        ...q,
        options: shuffleStable(
          q.options.map((text, index) => ({ text, index })),
          q.id,
        ),
      })),
    [pack],
  );

  const blocked = (action: () => void) => {
    if (!unlocked) {
      setWhy(tCopy(lang, "lockedWhy"));
      return;
    }
    action();
  };

  return (
    <section className="space-y-4" id="puertas" aria-labelledby="puertas-title">
      {quizOnly ? null : (
        <>
      <h3 id="puertas-title" className="font-display text-lg font-bold">
        {tCopy(lang, "doorsTitle")}
      </h3>
      <p className="ap-measure">{tCopy(lang, "doorsLead")}</p>
      <div className="sticky top-[var(--header-offset)] z-20 rounded-md bg-[#f6f4ef] py-2">
        <fieldset>
          <legend className="font-medium">{tCopy(lang, "modeAria")}</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={tCopy(lang, "modeAria")}>
            {(
              [
                ["step", tCopy(lang, "modeStep")],
                ["calm", tCopy(lang, "modeCalm")],
              ] as const
            ).map(([id, label]) => (
              <label key={id} className="ap-touch ap-btn inline-flex cursor-pointer items-center gap-2">
                <input type="radio" name="ap-mode" checked={mode === id} onChange={() => onMode(id)} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {DOORS.map((id) => {
          const selected = door === id;
          return (
            <article
              key={id}
              className="ap-card space-y-2"
              style={selected ? { borderColor: "#9a5600", borderWidth: 2 } : undefined}
            >
              <h4 className="font-bold">{pack.ui.doors[id]}</h4>
              <button
                type="button"
                className="ap-btn ap-btn-primary"
                aria-disabled={!unlocked}
                aria-describedby={!unlocked ? "puertas-lock" : undefined}
                onClick={() => blocked(() => onDoor(id))}
              >
                {selected ? tCopy(lang, "chosenDoor") : tCopy(lang, "chooseDoor")}
                {!unlocked ? ` · ${tCopy(lang, "locked")}` : ""}
              </button>
            </article>
          );
        })}
      </div>
      {door ? (
        <p className="ap-measure">
          {tCopy(lang, "doorStart", { title: sceneTitle(lang, DOOR_START[door]) })}{" "}
          <button type="button" className="ap-btn" onClick={() => blocked(() => onOpenScene(DOOR_START[door]))}>
            {tCopy(lang, "startSuggested")}
          </button>
        </p>
      ) : null}
        </>
      )}
      <div className="ap-card space-y-3">
        <h4 className="font-bold">{tCopy(lang, "placement")}</h4>
        <p className="ap-measure">{tCopy(lang, "placementLead")}</p>
        {shuffled.map((q) => (
          <fieldset key={q.id} className="space-y-2">
            <legend className="font-medium">{q.prompt}</legend>
            {q.options.map((opt) => (
              <label key={opt.text} className="ap-touch flex cursor-pointer items-start gap-2">
                <input
                  type="radio"
                  name={q.id}
                  checked={answers[q.id] === opt.index}
                  onChange={() => setAnswers((cur) => ({ ...cur, [q.id]: opt.index }))}
                  disabled={checked}
                />
                <span>{opt.text}</span>
              </label>
            ))}
            {checked ? (
              <div className="space-y-1" aria-live="polite">
                <p className={`rounded-md p-3 ${choiceMatches(answers[q.id], q.correct) ? "ap-ok" : "ap-warn"}`}>
                  <span aria-hidden="true">{choiceMatches(answers[q.id], q.correct) ? "✓ " : "✕ "}</span>
                  {choiceMatches(answers[q.id], q.correct) ? tCopy(lang, "reviewRight") : tCopy(lang, "reviewWrong")}
                </p>
                <p className="ap-ok rounded-md p-3">
                  <span aria-hidden="true">✓ </span>
                  {tCopy(lang, "correctOption")}: {pack.u0.questions.find((row) => row.id === q.id)?.options[q.correct]}
                  {q.why ? `. ${q.why}` : ""}
                </p>
              </div>
            ) : null}
          </fieldset>
        ))}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="ap-btn ap-btn-primary"
            aria-disabled={!unlocked}
            aria-describedby={!unlocked ? "puertas-lock" : undefined}
            onClick={() =>
              blocked(() => {
                const score = pack.u0.questions.filter((q) => choiceMatches(answers[q.id], q.correct)).length;
                setChecked(true);
                onPlacement(score);
              })
            }
          >
            {tCopy(lang, "verify")}
            {!unlocked ? ` · ${tCopy(lang, "locked")}` : ""}
          </button>
          <button
            type="button"
            className="ap-btn"
            aria-disabled={!unlocked}
            aria-describedby={!unlocked ? "puertas-lock" : undefined}
            onClick={() => blocked(onSkip)}
          >
            {pack.u0.skipLabel}
            {!unlocked ? ` · ${tCopy(lang, "locked")}` : ""}
          </button>
        </div>
        {!unlocked ? (
          <p id="puertas-lock" className="ap-warn rounded-md p-3">
            {why || tCopy(lang, "lockedWhy")}
          </p>
        ) : null}
      </div>
    </section>
  );
}
