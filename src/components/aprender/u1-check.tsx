import { useMemo, useState } from "react";
import { tCopy } from "@/content/aprender/copy";
import { sceneTitle } from "@/content/aprender/scene-nav";
import { u1CheckFor } from "@/content/aprender/u1-check-load";
import { scoreU1Check, shuffleU1Questions } from "@/domain/u1-check";
import type { AppLang } from "@/lib/locale";

export function U1Check({
  lang,
  alreadyPassed,
  alreadyScore,
  onDone,
  onOpenScene,
}: {
  lang: AppLang;
  alreadyPassed?: boolean;
  alreadyScore?: number | null;
  onDone: (score: number, passed: boolean) => void;
  onOpenScene: (id: string) => void;
}) {
  const questions = useMemo(() => shuffleU1Questions(u1CheckFor(lang)), [lang]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ score: number; passed: boolean; missedSceneIds: string[] } | null>(
    alreadyPassed ? { score: alreadyScore ?? 4, passed: true, missedSceneIds: [] } : null,
  );

  return (
    <section className="ap-card space-y-3" id="u1-check" aria-labelledby="u1-check-title">
      <h3 id="u1-check-title" className="font-display text-lg font-bold">
        {tCopy(lang, "u1Check")}
      </h3>
      <p>{tCopy(lang, "u1CheckLead")}</p>
      {questions.map((q) => (
        <fieldset key={q.id} className="space-y-2">
          <legend className="font-medium">{q.prompt}</legend>
          {q.options.map((opt) => (
            <label key={opt.id} className="ap-touch flex items-start gap-2">
              <input
                type="radio"
                name={q.id}
                checked={answers[q.id] === opt.id}
                onChange={() => setAnswers((cur) => ({ ...cur, [q.id]: opt.id }))}
              />
              <span>{opt.text}</span>
            </label>
          ))}
        </fieldset>
      ))}
      <button
        type="button"
        className="ap-btn ap-btn-primary"
        onClick={() => {
          const next = scoreU1Check(questions, answers);
          setResult(next);
          onDone(next.score, next.passed);
        }}
      >
        {tCopy(lang, "verify")}
      </button>
      {result ? (
        <div aria-live="polite" className="space-y-2">
          {Object.keys(answers).length > 0 ? questions.map((q) => {
            const correct = q.options.find((opt) => opt.id === q.correctId);
            const ok = answers[q.id] === q.correctId;
            return (
              <div key={q.id} className="space-y-1">
                <p className={`rounded-md p-3 ${ok ? "ap-ok" : "ap-warn"}`}>
                  <span aria-hidden="true">{ok ? "✓ " : "✕ "}</span>
                  {ok ? tCopy(lang, "reviewRight") : tCopy(lang, "reviewWrong")}: {q.prompt}
                </p>
                <p className="ap-ok rounded-md p-3">
                  <span aria-hidden="true">✓ </span>
                  {tCopy(lang, "correctOption")}: {correct?.text}
                </p>
              </div>
            );
          }) : null}
          {result.passed ? (
            <p className="ap-ok rounded-md p-3">{tCopy(lang, "u1Passed", { n: result.score })}</p>
          ) : (
            <div className="ap-warn space-y-2 rounded-md p-3">
              <p>
                {tCopy(lang, result.score >= 4 ? "u1Almost" : "u1Retry")} ({result.score} / 5)
              </p>
              <p className="font-medium">{tCopy(lang, "reviewScenes")}</p>
              <ul className="space-y-1">
                {result.missedSceneIds.map((id) => (
                  <li key={id}>
                    <button type="button" className="ap-btn" onClick={() => onOpenScene(id)}>
                      {sceneTitle(lang, id)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
