import { useEffect, useId, useRef, useState } from "react";
import { ONBOARDING_SCREENS, tCopy } from "@/content/aprender/copy";
import { formatHashGroups, hash16Of, sha256Text } from "@/domain/album21";
import type { AppLang } from "@/lib/locale";

const EXAMPLE = "bitacora de campo";

export function HashOnboarding({
  lang,
  open,
  replay,
  step: stepProp,
  onStep,
  onComplete,
  onClose,
}: {
  lang: AppLang;
  open: boolean;
  replay: boolean;
  step?: number;
  onStep?: (step: number) => void;
  onComplete: () => void;
  onClose: () => void;
}) {
  const screens = ONBOARDING_SCREENS[lang];
  const [innerStep, setInnerStep] = useState(0);
  const step = stepProp ?? innerStep;
  const setStep = (next: number | ((cur: number) => number)) => {
    const value = typeof next === "function" ? next(step) : next;
    if (onStep) onStep(value);
    else setInnerStep(value);
  };
  const [text, setText] = useState(EXAMPLE);
  const [hash, setHash] = useState("");
  const [prevHash, setPrevHash] = useState("");
  const [busy, setBusy] = useState(false);
  const [announce, setAnnounce] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const helpId = useId();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    headingRef.current?.focus();
  }, [open, step]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const handle = window.setTimeout(() => {
      setBusy(true);
      void sha256Text(text).then((next) => {
        if (cancelled) return;
        setHash((old) => {
          if (old && old !== next) {
            setPrevHash(old);
            setAnnounce(`${tCopy(lang, "demoRecalc")}. ${tCopy(lang, "demoNow")}: ${next}`);
          }
          return next;
        });
        setBusy(false);
      });
    }, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [text, open, lang]);

  useEffect(() => {
    if (!open || !replay) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, replay, onClose]);

  if (!open) return null;
  const screen = screens[step]!;
  const hash16 = hash ? hash16Of(hash) : "················";

  return (
    <section
      id="antes-de-empezar"
      className="ap-card space-y-4"
      aria-labelledby="antes-de-empezar-title"
      data-onboarding=""
    >
      <ol className="flex flex-wrap gap-2" aria-label={tCopy(lang, "beforeStart")}>
        {screens.map((_, i) => (
          <li key={i}>
            <span
              className="ap-touch inline-flex items-center justify-center rounded-full px-3 text-sm font-bold"
              aria-current={i === step ? "step" : undefined}
              style={i === step ? { background: "#f7931a", color: "#1d1d1b" } : { background: "#efece7" }}
            >
              {i + 1}
            </span>
          </li>
        ))}
      </ol>
      <h3
        id="antes-de-empezar-title"
        ref={headingRef}
        tabIndex={-1}
        className="font-display text-xl font-bold"
      >
        {tCopy(lang, "screenOf", { n: step + 1 })} · {screen.title}
      </h3>
      {step === 3 ? (
        <p className="ap-warn ap-measure rounded-md p-3">{tCopy(lang, "otsFuture")}</p>
      ) : (
        <p className="ap-measure">{screen.body}</p>
      )}

      {step === 1 ? (
        <div className="space-y-3">
          <label className="block font-medium" htmlFor="ap-demo-text">
            {tCopy(lang, "demoLabel")}
          </label>
          <p id={helpId} className="ap-muted text-sm">
            {tCopy(lang, "demoHelp")}
          </p>
          <input
            id="ap-demo-text"
            className="ap-touch w-full rounded-md border border-[#8a847c] bg-white px-3"
            value={text}
            aria-describedby={helpId}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="ap-btn"
              onClick={() => setText((cur) => (cur ? `${cur.slice(0, -1)}${cur.slice(-1) === "a" ? "e" : "a"}` : "a"))}
            >
              {tCopy(lang, "demoChange")}
            </button>
            <button type="button" className="ap-btn" onClick={() => setText(EXAMPLE)}>
              {tCopy(lang, "demoReset")}
            </button>
          </div>
          <p className="text-sm">{tCopy(lang, "demoLocal")}</p>
          <div aria-live="polite" aria-atomic="true" className="space-y-2">
            <p className="font-medium">{tCopy(lang, "demoHash")}</p>
            <p className={busy ? "ap-hash text-sm" : "ap-hash ap-hash-now text-sm"}>
              {busy ? tCopy(lang, "demoComputing") : formatHashGroups(hash)}
            </p>
            {prevHash && prevHash !== hash ? (
              <div className="ap-warn space-y-2 rounded-md p-3 text-sm">
                <p className="font-bold">{tCopy(lang, "demoRecalc")}</p>
                <p className="ap-hash-before">
                  {tCopy(lang, "demoBefore")}: <span className="ap-hash">{formatHashGroups(prevHash)}</span>
                </p>
                <p className="ap-hash-now">
                  {tCopy(lang, "demoNow")}: <span className="ap-hash">{formatHashGroups(hash)}</span>
                </p>
              </div>
            ) : null}
            <p className="sr-only">{announce}</p>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <p className="ap-hash rounded-md bg-[#efece7] p-3 text-sm">{tCopy(lang, "filePreview", { hash: hash16 })}</p>
      ) : null}

      {hydrated ? null : (
        <div className="space-y-3 border-t border-[#e6e6e6] pt-3">
          {screens.map((item, i) => (
            <article key={item.title}>
              <h4 className="font-bold">
                {tCopy(lang, "screenOf", { n: i + 1 })} · {item.title}
              </h4>
              <p className="ap-measure">{item.body}</p>
            </article>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" className="ap-btn" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
          {tCopy(lang, "prev")}
        </button>
        {step < 3 ? (
          <button type="button" className="ap-btn ap-btn-primary" onClick={() => setStep((s) => Math.min(3, s + 1))}>
            {tCopy(lang, "next")}
          </button>
        ) : (
          <button type="button" className="ap-btn ap-btn-primary" onClick={onComplete}>
            {tCopy(lang, "start")}
          </button>
        )}
        {replay ? (
          <button type="button" className="ap-btn" onClick={onClose}>
            {tCopy(lang, "close")}
          </button>
        ) : null}
      </div>
    </section>
  );
}
