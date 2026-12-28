import { useState } from "react";
import { tCopy } from "@/content/aprender/copy";
import { unitsFor } from "@/content/aprender/load";
import type { AppLang } from "@/lib/locale";

export function U1Check({
  lang,
  onDone,
}: {
  lang: AppLang;
  onDone: (score: number, passed: boolean) => void;
}) {
  const pack = unitsFor(lang);
  const scenes = pack.units[0]?.scenes ?? [];
  const questions = [
    ...scenes.map((scene) => ({
      id: scene.id,
      prompt: scene.stepPrompt,
      options: [scene.summaryWhy, pack.u0.questions[0]!.options[0]!, pack.u0.questions[2]!.options[2]!],
      correct: 0,
    })),
    {
      id: "u1-extra",
      prompt: pack.u0.questions[1]!.prompt,
      options: pack.u0.questions[1]!.options,
      correct: pack.u0.questions[1]!.correct,
    },
  ];
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [score, setScore] = useState<number | null>(null);

  return (
    <section className="ap-card space-y-3" id="u1-check" aria-labelledby="u1-check-title">
      <h3 id="u1-check-title" className="font-display text-lg font-bold">
        {tCopy(lang, "u1Check")}
      </h3>
      <p>{tCopy(lang, "u1CheckLead")}</p>
      {questions.map((q) => (
        <fieldset key={q.id} className="space-y-2">
          <legend className="font-medium">{q.prompt}</legend>
          {q.options.map((opt, idx) => (
            <label key={opt} className="ap-touch flex items-start gap-2">
              <input
                type="radio"
                name={q.id}
                checked={answers[q.id] === idx}
                onChange={() => setAnswers((cur) => ({ ...cur, [q.id]: idx }))}
              />
              <span>{opt}</span>
            </label>
          ))}
        </fieldset>
      ))}
      <button
        type="button"
        className="ap-btn ap-btn-primary"
        onClick={() => {
          const n = questions.filter((q) => answers[q.id] === q.correct).length;
          setScore(n);
          onDone(n, n >= 4);
        }}
      >
        {tCopy(lang, "verify")}
      </button>
      {score !== null ? (
        <p aria-live="polite">
          {score} / 5
        </p>
      ) : null}
    </section>
  );
}
