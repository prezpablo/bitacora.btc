import { useEffect, useState } from "react";
import { tCopy } from "@/content/aprender/copy";
import { modulesFor } from "@/content/aprender/modules-load";
import type { Certainty } from "@/domain/aprender-progress";
import type { AppLang } from "@/lib/locale";
import { ExampleNotice } from "./example-notice";
import { LabChoice } from "./lab-choice";

export function QuantumExposureLab({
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
  const lab = pack.modules.quantumExposureLab;
  const [i, setI] = useState(0);
  const scene = lab.scenes[i]!;
  const source = pack.sources[0] ?? "";
  const sourceOk = source.startsWith("https://");
  useEffect(() => {
    document.getElementById("cuantica-title")?.focus();
  }, []);

  return (
    <section className="ap-card space-y-4" id="cuantica" aria-labelledby="cuantica-title">
      <h3 id="cuantica-title" tabIndex={-1} className="font-display text-lg font-bold">
        {lab.title}
      </h3>
      <p className="ap-measure">{lab.objective}</p>
      <p className="ap-warn inline-flex rounded-md px-3 py-2 text-sm font-bold">{tCopy(lang, "noPanic")}</p>
      <ExampleNotice lang={lang} />
      {sourceOk ? (
        <p>
          <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={source} rel="noopener noreferrer">
            {tCopy(lang, "labSource")}
          </a>
        </p>
      ) : null}
      {scene.id === "q-s1-exposicion" ? (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <article className="ap-ok space-y-2 rounded-md p-3">
              <h4 className="font-bold">✓ {tCopy(lang, "hashedCase")}</h4>
              <p>{tCopy(lang, "hashedLead")}</p>
            </article>
            <article className="ap-warn space-y-2 rounded-md p-3">
              <h4 className="font-bold">! {tCopy(lang, "exposedCase")}</h4>
              <p>{tCopy(lang, "exposedLead")}</p>
            </article>
          </div>
          <p className="ap-measure text-sm">{tCopy(lang, "quantumTaproot")}</p>
        </div>
      ) : null}
      {scene.id === "q-s2-migracion" ? <p className="ap-measure text-sm">{tCopy(lang, "quantumBip360")}</p> : null}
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
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="ap-btn"
          aria-disabled={i === 0}
          onClick={() => {
            if (i === 0) return;
            setI((n) => Math.max(0, n - 1));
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
          }}
        >
          {tCopy(lang, "next")}
        </button>
      </div>
    </section>
  );
}
