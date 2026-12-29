import { useState } from "react";
import { tCopy } from "@/content/aprender/copy";
import { unitsFor } from "@/content/aprender/load";
import type { Scene } from "@/content/aprender/load";
import { calibrationKey, type Certainty } from "@/domain/aprender-progress";
import type { AppLang } from "@/lib/locale";
import { AfterVerify, type AfterVerifyInfo } from "./after-verify";
import { CertaintyMeter } from "./certainty-meter";
import { SealImg } from "./seals";

type ClueScene = Scene & {
  interactive: { type: "decision_clues"; items: { id: string; text: string; isTarget: boolean; why: string }[] };
};

export function DecisionScene({
  lang,
  scene,
  labels,
  mode,
  onSealed,
  after,
}: {
  lang: AppLang;
  scene: ClueScene;
  labels: { sure: string; hunch: string; try: string };
  mode: "step" | "calm";
  onSealed: (result: { accuracy: boolean; perfect: boolean; certainty: Certainty }) => void;
  after?: AfterVerifyInfo;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const [certainty, setCertainty] = useState<Certainty | null>(null);
  const [review, setReview] = useState(false);
  const [hint, setHint] = useState("");
  const [accuracy, setAccuracy] = useState(false);

  const items = scene.interactive.items;
  const toggle = (id: string) => {
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };

  const verify = () => {
    if (!certainty || picked.length === 0) {
      setHint(tCopy(lang, "verifyNeed"));
      return;
    }
    setHint("");
    setReview(true);
    const targets = items.filter((i) => i.isTarget).map((i) => i.id);
    const ok = targets.every((id) => picked.includes(id)) && picked.every((id) => targets.includes(id));
    setAccuracy(ok);
    onSealed({ accuracy: ok, perfect: ok, certainty });
  };

  const calibration =
    review && certainty ? unitsFor(lang).ui.calibration[calibrationKey(accuracy, certainty)] : undefined;

  return (
    <div className="space-y-4">
      {mode === "calm" ? <p className="ap-measure text-[1.125rem]">{scene.calmIntro}</p> : <p className="ap-measure">{scene.calmIntro}</p>}
      <p className="font-medium">{scene.stepPrompt}</p>
      <div role="group" aria-label={tCopy(lang, "cluesAria")} className="space-y-2">
        {items.map((item) => {
          const on = picked.includes(item.id);
          return (
            <label key={item.id} className="ap-touch flex cursor-pointer items-start gap-3 rounded-md border border-[#8a847c] bg-white p-3">
              <input
                type="checkbox"
                className="mt-1 size-5"
                checked={on}
                onChange={() => toggle(item.id)}
              />
              {on ? <SealImg name="sello-pista" alt="" size={28} /> : null}
              <span>{item.text}</span>
            </label>
          );
        })}
      </div>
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
        <div className="space-y-2" aria-live="polite">
          {items.map((item) => {
            const marked = picked.includes(item.id);
            const ok = marked === item.isTarget;
            return (
              <p key={item.id} className={`rounded-md p-3 ${ok ? "ap-ok" : "ap-risk"}`}>
                {ok ? "✓ " : "! "}
                {item.text}: {item.why}
              </p>
            );
          })}
          <p className="ap-measure">{scene.summaryWhy}</p>
          <AfterVerify lang={lang} info={{ ...after, calibration }} />
        </div>
      ) : null}
    </div>
  );
}
