import { useState } from "react";
import { tCopy } from "@/content/aprender/copy";
import { labFor } from "@/content/aprender/laboratorio-load";
import { sceneById, unitsFor } from "@/content/aprender/load";
import type { AprenderProgress, Certainty } from "@/domain/aprender-progress";
import type { AppLang } from "@/lib/locale";
import { ChoiceCheck } from "./choice-check";
import { DecisionScene } from "./decision-scene";
import { LabSeal, PressedMark } from "./lab-intro";
import { OrderSteps } from "./order-steps";
import { WorkbenchSim } from "./workbench-sim";

const MIXED_WRITE = [2, 0, 3, 1];

export function BackupStop({
  lang,
  progress,
  onSealScene,
  onDone,
}: {
  lang: AppLang;
  progress: AprenderProgress;
  onSealScene: (sceneId: string, result: { accuracy: boolean; perfect: boolean; certainty: Certainty }) => void;
  onDone: () => void;
}) {
  const pack = labFor(lang);
  const s = pack.stop2;
  const units = unitsFor(lang);
  const labels = units.ui.certainty;
  const [open, setOpen] = useState<"write" | "where" | "avoid" | null>(null);
  const s2 = sceneById(lang, "u2-s2-frase-respaldo");
  const s3 = sceneById(lang, "u2-s3-donde-guardar");
  const s4 = sceneById(lang, "u2-s4-plan-respaldo");
  const doneInNotebook = (id: string) => progress.findings.some((f) => f.sceneId === id);

  return (
    <section className="ap-card space-y-4" id="parada-2" aria-labelledby="parada-2-title">
      <LabSeal text={pack.intro.seal} />
      <h3 id="parada-2-title" tabIndex={-1} className="font-display text-lg font-bold">
        {s.title}
      </h3>
      <p className="ap-measure">{s.lead}</p>
      <div>
        <h4 className="font-bold">{s.phraseTitle}</h4>
        <p className="ap-toy-badge">{pack.path.phraseBadge}</p>
        <ol className="mt-2 grid gap-1 sm:grid-cols-2">
          {s.phraseWords.map((word, i) => (
            <li key={`${word}-${i}`}>
              {i + 1}. {word}
            </li>
          ))}
        </ol>
        <p className="ap-muted text-sm">{s.phraseNote}</p>
      </div>
      <h4 className="font-bold">{s.stepsTitle}</h4>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="ap-btn" aria-pressed={open === "write"} onClick={() => setOpen("write")}>
          <PressedMark on={open === "write"} />
          {s.stepWrite}
        </button>
        <button type="button" className="ap-btn" aria-pressed={open === "where"} onClick={() => setOpen("where")}>
          <PressedMark on={open === "where"} />
          {s.stepWhere}
          {doneInNotebook("u2-s3-donde-guardar") ? ` · ${pack.path.doneInNotebook}` : ""}
        </button>
        <button type="button" className="ap-btn" aria-pressed={open === "avoid"} onClick={() => setOpen("avoid")}>
          <PressedMark on={open === "avoid"} />
          {s.stepAvoid}
          {doneInNotebook("u2-s2-frase-respaldo") || doneInNotebook("u2-s4-plan-respaldo")
            ? ` · ${pack.path.doneInNotebook}`
            : ""}
        </button>
      </div>
      {open === "write" ? (
        <OrderSteps
          lang={lang}
          labels={labels}
          prompt={s.orderPrompt}
          steps={s.orderSteps}
          mixed={MIXED_WRITE.map((i) => s.orderSteps[i]!)}
          verifyLabel={pack.path.verify}
          needLabel={tCopy(lang, "verifyNeed")}
          okText={s.checkOk}
          retryText={s.checkRetry}
          onVerified={() => undefined}
        />
      ) : null}
      {open === "where" && s3 && s3.interactive.type === "workbench_options" ? (
        <WorkbenchSim
          lang={lang}
          scene={s3 as typeof s3 & { interactive: { type: "workbench_options"; options: { id: string; label: string; effect: string; isCorrect: boolean; why: string }[] } }}
          labels={labels}
          fakeNotice={units.ui.fakeDataNotice}
          mode={progress.mode}
          onSealed={(result) => onSealScene(s3.id, result)}
        />
      ) : null}
      {open === "avoid" ? (
        <div className="space-y-4">
          {s2 && s2.interactive.type === "decision_clues" ? (
            <DecisionScene
              lang={lang}
              scene={s2 as typeof s2 & { interactive: { type: "decision_clues"; items: { id: string; text: string; isTarget: boolean; why: string }[] } }}
              labels={labels}
              mode={progress.mode}
              onSealed={(result) => onSealScene(s2.id, result)}
            />
          ) : null}
          {s4 && s4.interactive.type === "decision_clues" ? (
            <DecisionScene
              lang={lang}
              scene={s4 as typeof s4 & { interactive: { type: "decision_clues"; items: { id: string; text: string; isTarget: boolean; why: string }[] } }}
              labels={labels}
              mode={progress.mode}
              onSealed={(result) => onSealScene(s4.id, result)}
            />
          ) : null}
        </div>
      ) : null}
      <p className="ap-measure">{s.reveal}</p>
      <ChoiceCheck
        lang={lang}
        labels={labels}
        prompt={s.checkPrompt}
        options={s.checkOptions}
        correctIndex={0}
        verifyLabel={pack.path.verify}
        needLabel={tCopy(lang, "verifyNeed")}
        okText={s.checkOk}
        retryText={s.checkRetry}
        name="stop2-check"
        onVerified={() => onDone()}
      />
    </section>
  );
}
