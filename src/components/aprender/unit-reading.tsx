import { tCopy } from "@/content/aprender/copy";
import { unitsFor } from "@/content/aprender/load";
import type { AppLang } from "@/lib/locale";

/** Always in the document so every unit is readable without JavaScript. */
export function UnitReading({ lang }: { lang: AppLang }) {
  const pack = unitsFor(lang);
  return (
    <div className="space-y-6" data-unit-reading="">
      <article className="ap-card space-y-3">
        <h3 className="font-display text-lg font-bold">{pack.u0.title}</h3>
        <p className="ap-measure">{pack.u0.objective}</p>
        <ol className="list-decimal space-y-2 pl-5">
          {pack.u0.questions.map((q) => (
            <li key={q.id}>
              <p className="font-medium">{q.prompt}</p>
              <ul className="list-disc pl-5">
                {q.options.map((opt) => (
                  <li key={opt}>{opt}</li>
                ))}
              </ul>
              <p className="ap-muted text-sm">{q.why}</p>
            </li>
          ))}
        </ol>
      </article>
      {pack.units.map((unit) => (
        <article key={unit.id} className="ap-card space-y-4">
          <h3 className="font-display text-lg font-bold">{unit.title}</h3>
          <p className="ap-measure">{unit.objective}</p>
          {unit.scenes.map((scene) => (
            <section key={scene.id} id={`leer-${scene.id}`} className="space-y-2 border-t border-[#e6e6e6] pt-3">
              <h4 className="font-bold">
                {scene.title} · {tCopy(lang, "minutes", { n: scene.minutes })}
              </h4>
              <p className="ap-measure">{scene.objective}</p>
              <p className="ap-measure">{scene.calmIntro}</p>
              <p className="font-medium">{scene.stepPrompt}</p>
              {scene.interactive.type === "decision_clues" ? (
                <ul className="list-disc space-y-1 pl-5">
                  {(scene.interactive.items ?? []).map((item) => (
                    <li key={item.id}>
                      {item.text} — {item.why}
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="list-disc space-y-1 pl-5">
                  {(scene.interactive.options ?? []).map((opt) => (
                    <li key={opt.id}>
                      {opt.label}: {opt.effect} {opt.why}
                    </li>
                  ))}
                </ul>
              )}
              <p className="ap-measure">{scene.summaryWhy}</p>
            </section>
          ))}
        </article>
      ))}
    </div>
  );
}
