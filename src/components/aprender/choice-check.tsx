import { useMemo, useState } from "react";
import { choiceMatches, shuffleStable } from "@/domain/aprender-checks";
import type { Certainty } from "@/domain/aprender-progress";
import type { AppLang } from "@/lib/locale";
import { CertaintyMeter } from "./certainty-meter";
import { CheckReveal } from "./check-reveal";

export function ChoiceCheck({
  lang,
  labels,
  prompt,
  options,
  correctIndex,
  verifyLabel,
  needLabel,
  okText,
  retryText,
  name,
  onVerified,
}: {
  lang: AppLang;
  labels: { sure: string; hunch: string; try: string };
  prompt: string;
  options: readonly string[];
  correctIndex: number;
  verifyLabel: string;
  needLabel: string;
  okText: string;
  retryText: string;
  name: string;
  onVerified: (accuracy: boolean, certainty: Certainty) => void;
}) {
  const order = useMemo(
    () => shuffleStable(options.map((text, index) => ({ text, index })), name),
    [options, name],
  );
  const [choice, setChoice] = useState<number | null>(null);
  const [certainty, setCertainty] = useState<Certainty | null>(null);
  const [hint, setHint] = useState("");
  const [result, setResult] = useState<boolean | null>(null);

  const verify = () => {
    if (choice === null || !certainty) {
      setHint(needLabel);
      return;
    }
    const ok = choiceMatches(choice, correctIndex);
    setHint("");
    setResult(ok);
    onVerified(ok, certainty);
  };

  return (
    <fieldset className="space-y-2">
      <legend className="font-medium">{prompt}</legend>
      {order.map((opt) => (
        <label key={opt.text} className="ap-touch ap-choice cursor-pointer">
          <input
            type="radio"
            name={name}
            checked={choice === opt.index}
            onChange={() => setChoice(opt.index)}
            disabled={result !== null}
          />
          <span>{opt.text}</span>
        </label>
      ))}
      <CertaintyMeter lang={lang} labels={labels} value={certainty} onChange={setCertainty} name={`cert-${name}`} />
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
        <CheckReveal lang={lang} ok={result} correctLabel={options[correctIndex] ?? ""} why={result ? okText : retryText} />
      )}
    </fieldset>
  );
}
