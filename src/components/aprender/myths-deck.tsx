import { useMemo, useState } from "react";
import { shuffleStable } from "@/domain/aprender-checks";
import { tCopy } from "@/content/aprender/copy";
import { mythsFor } from "@/content/aprender/load";
import type { Certainty } from "@/domain/aprender-progress";
import type { AppLang } from "@/lib/locale";
import { CertaintyMeter } from "./certainty-meter";
import { DeepDive } from "./deep-dive";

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
  const [done, setDone] = useState(false);
  const item = items[i]!;
  const last = i === items.length - 1;
  const verdictLabel = (value: string) =>
    value === "mito" ? tCopy(lang, "myth") : value === "depende" ? tCopy(lang, "depends") : tCopy(lang, "truth");
  const verdicts = useMemo(
    () =>
      shuffleStable(
        [
          ["mito", tCopy(lang, "myth")],
          ["verdad", tCopy(lang, "truth")],
          ["depende", tCopy(lang, "depends")],
        ] as const,
        item.id,
      ),
    [item.id, lang],
  );

  const verify = () => {
    if (!verdict || !certainty) {
      setHint(tCopy(lang, "verifyNeed"));
      return;
    }
    setHint("");
    setShown(true);
    onAnswered(item.id, verdict, certainty);
  };

  const go = (next: number) => {
    setI(next);
    setVerdict(null);
    setCertainty(null);
    setShown(false);
    setDone(false);
  };

  return (
    <section className="ap-card space-y-4" id="mitos" aria-labelledby="mitos-title">
      <h3 id="mitos-title" tabIndex={-1} className="font-display text-lg font-bold">
        {pack.mythsDeck.title}
      </h3>
      <p className="ap-measure">{pack.mythsDeck.objective}</p>
      <p className="ap-muted text-sm">{tCopy(lang, "mythOf", { n: i + 1, total: items.length })}</p>
      <div className={`ap-myth-card ${shown ? "is-flipped" : ""}`}>
        <p className="text-lg font-medium">{item.statement}</p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={pack.mythsDeck.title}>
        {verdicts.map(([id, label]) => (
          <button
            key={id}
            type="button"
            className="ap-btn"
            aria-pressed={verdict === id}
            onClick={() => setVerdict(id)}
          >
            {shown && item.verdict === id ? <span aria-hidden="true">✓ </span> : null}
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
        <div className={`${verdict === item.verdict ? "ap-ok" : "ap-warn"} space-y-2 rounded-md p-3`} aria-live="polite">
          <p className="font-bold">
            <span aria-hidden="true">{verdict === item.verdict ? "✓ " : "! "}</span>
            {verdict === item.verdict ? tCopy(lang, "mythHit") : tCopy(lang, "mythWas", { verdict: verdictLabel(item.verdict) })}
          </p>
          <p className="ap-ok rounded-md p-3">
            <span aria-hidden="true">✓ </span>
            {tCopy(lang, "correctOption")}: {verdictLabel(item.verdict)}
          </p>
          <p>
            {tCopy(lang, "mythExplain")}: {item.why}
          </p>
        </div>
      ) : null}
      {done ? (
        <p className="ap-ok rounded-md p-3" role="status">
          {tCopy(lang, "mythsDone")}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="ap-btn" onClick={() => go(Math.max(0, i - 1))}>
          {tCopy(lang, "prev")}
        </button>
        <button
          type="button"
          className="ap-btn"
          onClick={() => {
            if (last) {
              setDone(true);
              return;
            }
            go(Math.min(items.length - 1, i + 1));
          }}
        >
          {tCopy(lang, "next")}
        </button>
      </div>
      <DeepDive lang={lang} moduleId="myths" />
    </section>
  );
}
