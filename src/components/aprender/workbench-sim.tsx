import { useMemo, useState } from "react";
import { optionMatches, shuffleStable } from "@/domain/aprender-checks";
import { tCopy } from "@/content/aprender/copy";
import { unitsFor } from "@/content/aprender/load";
import type { Scene } from "@/content/aprender/load";
import { calibrationKey, type Certainty } from "@/domain/aprender-progress";
import type { AppLang } from "@/lib/locale";
import { AfterVerify, type AfterVerifyInfo } from "./after-verify";
import { CertaintyMeter } from "./certainty-meter";
import { ExampleNotice } from "./example-notice";
import { SealImg } from "./seals";

type BenchScene = Scene & {
  interactive: {
    type: "workbench_options";
    options: { id: string; label: string; effect: string; isCorrect: boolean; why: string }[];
  };
};

export function WorkbenchSim({
  lang,
  scene,
  labels,
  fakeNotice,
  mode,
  onSealed,
  after,
}: {
  lang: AppLang;
  scene: BenchScene;
  labels: { sure: string; hunch: string; try: string };
  fakeNotice: string;
  mode: "step" | "calm";
  onSealed: (result: { accuracy: boolean; perfect: boolean; certainty: Certainty }) => void;
  after?: AfterVerifyInfo;
}) {
  const options = useMemo(() => shuffleStable(scene.interactive.options, scene.id), [scene]);
  const [choice, setChoice] = useState<string | null>(null);
  const [certainty, setCertainty] = useState<Certainty | null>(null);
  const [review, setReview] = useState(false);
  const [hint, setHint] = useState("");
  const [accuracy, setAccuracy] = useState(false);
  const picked = options.find((o) => o.id === choice) ?? null;

  const verify = () => {
    if (!choice || !certainty) {
      setHint(tCopy(lang, "verifyNeed"));
      return;
    }
    setHint("");
    setReview(true);
    const correct = scene.interactive.options.find((opt) => opt.isCorrect);
    const ok = optionMatches(choice, correct?.id ?? "");
    setAccuracy(ok);
    onSealed({ accuracy: ok, perfect: ok, certainty });
  };

  const calibration =
    review && certainty ? unitsFor(lang).ui.calibration[calibrationKey(accuracy, certainty)] : undefined;

  return (
    <div className="space-y-4">
      <ExampleNotice lang={lang} text={fakeNotice} />
      {mode === "calm" ? <p className="ap-measure text-[1.125rem]">{scene.calmIntro}</p> : <p className="ap-measure">{scene.calmIntro}</p>}
      <p className="font-medium">{tCopy(lang, "workbench")}</p>
      <p className="font-medium">{scene.stepPrompt}</p>
      <div role="radiogroup" aria-label={scene.stepPrompt} className="space-y-2">
        {options.map((opt) => (
          <label key={opt.id} className="ap-touch flex min-h-14 cursor-pointer items-start gap-3 rounded-md border border-[#8a847c] bg-white p-3">
            <input
              type="radio"
              name={`bench-${scene.id}`}
              checked={choice === opt.id}
              onChange={() => setChoice(opt.id)}
            />
            <span>
              <span className="font-medium">{opt.label}</span>
              <span className="mt-1 block text-sm">{opt.effect}</span>
            </span>
          </label>
        ))}
      </div>
      {picked ? (
        <div aria-live="polite" className="rounded-md bg-[#efece7] p-3">
          {picked.effect}
        </div>
      ) : null}
      <CertaintyMeter lang={lang} labels={labels} value={certainty} onChange={setCertainty} name={`cert-${scene.id}`} />
      {hint ? (
        <p className="ap-warn rounded-md p-3" role="status">
          {hint}
        </p>
      ) : null}
      <button type="button" className="ap-btn ap-btn-primary" onClick={verify}>
        {tCopy(lang, "verify")}
      </button>
      {review ? (
        <div className="space-y-2" aria-live="polite" aria-label={tCopy(lang, "resultAria")}>
          <p className={`rounded-md p-3 ${accuracy ? "ap-ok" : "ap-warn"}`}>
            <span aria-hidden="true">{accuracy ? "✓ " : "✕ "}</span>
            {accuracy ? tCopy(lang, "reviewRight") : tCopy(lang, "reviewWrong")}
          </p>
          {options.map((opt) => (
            <p key={opt.id} className={`rounded-md p-3 ${opt.isCorrect ? "ap-ok" : "ap-warn"}`}>
              {opt.isCorrect ? <SealImg name="sello-verificado" alt="" size={24} /> : null}{" "}
              <span aria-hidden="true">{opt.isCorrect ? "✓ " : "✕ "}</span>
              {opt.isCorrect ? tCopy(lang, "correctOption") : tCopy(lang, "reviewWrong")}: {opt.label}: {opt.why}
            </p>
          ))}
          <p className="ap-measure">{scene.summaryWhy}</p>
          <AfterVerify lang={lang} info={{ ...after, calibration }} />
        </div>
      ) : null}
    </div>
  );
}
