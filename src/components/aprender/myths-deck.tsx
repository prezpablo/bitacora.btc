import { useState } from "react";
import { tCopy } from "@/content/aprender/copy";
import { mythsFor } from "@/content/aprender/load";
import type { Certainty } from "@/domain/aprender-progress";
import type { AppLang } from "@/lib/locale";
import { CertaintyMeter } from "./certainty-meter";

type Verdict = "mito" | "verdad" | "depende";

export function MythsDeck({
  lang,
  labels,
  onAnswered,
}: {
  lang: AppLang;
  labels: { sure: string; hunch: string; try: string };
  onAnswered: (id: string, verdict: Verdict, certainty: Certainty) => void;
}) {
  const pack = mythsFor(lang);
  const items = pack.mythsDeck.items;
  const [i, setI] = useState(0);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [certainty, setCertainty] = useState<Certainty | null>(null);
  const [shown, setShown] = useState(false);
  const [hint, setHint] = useState("");
  const item = items[i]!;

  const verify = () => {
    if (!verdict || !certainty) {
      setHint(tCopy(lang, "verifyNeed"));
      return;
    }
    setHint("");
    setShown(true);
    onAnswered(item.id, verdict, certainty);
  };

  return (
    <section className="ap-card space-y-4" id="mitos" aria-labelledby="mitos-title">
      <h3 id="mitos-title" className="font-display text-lg font-bold">
        {pack.mythsDeck.title}
      </h3>
      <p className="ap-measure">{pack.mythsDeck.objective}</p>
      <p className="text-lg font-medium">{item.statement}</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label={pack.mythsDeck.title}>
        {(
          [
            ["mito", tCopy(lang, "myth")],
            ["verdad", tCopy(lang, "truth")],
            ["depende", tCopy(lang, "depends")],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className="ap-btn"
            aria-pressed={verdict === id}
            onClick={() => setVerdict(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <CertaintyMeter lang={lang} labels={labels} value={certainty} onChange={setCertainty} name={`myth-${item.id}`} />
      {hint ? (
        <p className="ap-warn rounded-md p-3" role="status">
          {hint}
        </p>
      ) : null}
      <button type="button" className="ap-btn ap-btn-primary" onClick={verify}>
        {tCopy(lang, "verify")}
      </button>
      {shown ? (
        <div className="ap-ok space-y-2 rounded-md p-3" aria-live="polite">
          <p className="font-bold">
            {item.verdict === "mito" ? tCopy(lang, "myth") : item.verdict === "depende" ? tCopy(lang, "depends") : tCopy(lang, "truth")}
          </p>
          <p>
            {tCopy(lang, "mythExplain")}: {item.why}
          </p>
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="ap-btn"
          onClick={() => {
            setI((n) => Math.max(0, n - 1));
            setVerdict(null);
            setCertainty(null);
            setShown(false);
          }}
        >
          {tCopy(lang, "prev")}
        </button>
        <button
          type="button"
          className="ap-btn"
          onClick={() => {
            setI((n) => Math.min(items.length - 1, n + 1));
            setVerdict(null);
            setCertainty(null);
            setShown(false);
          }}
        >
          {tCopy(lang, "next")}
        </button>
      </div>
    </section>
  );
}
