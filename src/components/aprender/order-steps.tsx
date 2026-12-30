import { useState } from "react";
import { orderMatches } from "@/domain/aprender-checks";
import type { Certainty } from "@/domain/aprender-progress";
import type { AppLang } from "@/lib/locale";
import { CertaintyMeter } from "./certainty-meter";
import { CheckReveal } from "./check-reveal";
import { PressedMark } from "./lab-intro";

export function OrderSteps({
  lang,
  labels,
  prompt,
  steps,
  mixed,
  verifyLabel,
  needLabel,
  okText,
  retryText,
  onVerified,
}: {
  lang: AppLang;
  labels: { sure: string; hunch: string; try: string };
  prompt: string;
  steps: readonly string[];
  mixed: readonly string[];
  verifyLabel: string;
  needLabel: string;
  okText: string;
  retryText: string;
  onVerified: (accuracy: boolean, certainty: Certainty) => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const [certainty, setCertainty] = useState<Certainty | null>(null);
  const [hint, setHint] = useState("");
  const [result, setResult] = useState<boolean | null>(null);

  const toggle = (step: string) => {
    if (result !== null) return;
    setPicked((cur) => (cur.includes(step) ? cur.filter((item) => item !== step) : [...cur, step]));
  };

  const verify = () => {
    if (picked.length !== steps.length || !certainty) {
      setHint(needLabel);
      return;
    }
    const ok = orderMatches(picked, steps);
    setHint("");
    setResult(ok);
    onVerified(ok, certainty);
  };

  return (
    <div className="space-y-3">
      <p className="font-medium">{prompt}</p>
      <ol className="space-y-1">
        {picked.map((step, i) => (
          <li key={`${step}-${i}`}>
            {i + 1}. {step}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        {mixed.map((step) => (
          <button
            key={step}
            type="button"
            className="ap-btn"
            aria-pressed={picked.includes(step)}
            onClick={() => toggle(step)}
          >
            <PressedMark on={picked.includes(step)} />
            {step}
          </button>
        ))}
      </div>
      <CertaintyMeter lang={lang} labels={labels} value={certainty} onChange={setCertainty} name={`order-${prompt}`} />
      {hint ? (
        <p className="ap-warn rounded-md p-3" role="status">
          {hint}
        </p>
      ) : null}
      {result === null ? (
        <button type="button" className="ap-btn ap-btn-primary" onClick={verify}>
          {verifyLabel}
        </button>
      ) : (
        <CheckReveal
          lang={lang}
          ok={result}
          correctLabel={steps.map((step, i) => `${i + 1}. ${step}`).join(" → ")}
          why={result ? okText : retryText}
        />
      )}
    </div>
  );
}
