import { useState } from "react";
import { labFill, labFor } from "@/content/aprender/laboratorio-load";
import {
  DEFAULT_TOY_PRIVATE,
  toyPublicKey,
  toySignature,
  toySignatureMatches,
  type ToyMessageId,
  type ToyPrivate,
} from "@/domain/toy-keys";
import type { AppLang } from "@/lib/locale";
import { PressedMark } from "./lab-intro";

export function ToySignDemo({ lang, toyKey }: { lang: AppLang; toyKey: ToyPrivate | null }) {
  const pack = labFor(lang);
  const s = pack.stop3;
  const priv = toyKey ?? DEFAULT_TOY_PRIVATE;
  const pub = toyPublicKey(priv);
  const [message, setMessage] = useState<ToyMessageId | null>(null);
  const [changed, setChanged] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<"ok" | "fail" | null>(null);
  const currentId: ToyMessageId | null = !message ? null : changed ? (message === "A" ? "A2" : "B2") : message;
  const messageText = !message
    ? ""
    : changed
      ? message === "A"
        ? s.changedMessage
        : s.changedMessageB
      : message === "A"
        ? s.messageA
        : s.messageB;

  return (
    <div className="space-y-3">
      <h4 className="font-bold">{s.signTitle}</h4>
      <p className="ap-measure">{s.signLead}</p>
      <p>{labFill(s.usingKey, { n: priv, k: pub })}</p>
      <p className="ap-toy-badge">{pack.path.toyBadge}</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="ap-btn"
          aria-pressed={message === "A" && !changed}
          onClick={() => {
            setMessage("A");
            setChanged(false);
            setSignature(null);
            setVerdict(null);
          }}
        >
          <PressedMark on={message === "A" && !changed} />
          {s.messageA}
        </button>
        <button
          type="button"
          className="ap-btn"
          aria-pressed={message === "B"}
          onClick={() => {
            setMessage("B");
            setChanged(false);
            setSignature(null);
            setVerdict(null);
          }}
        >
          <PressedMark on={message === "B"} />
          {s.messageB}
        </button>
      </div>
      {messageText ? <p>{messageText}</p> : null}
      <button
        type="button"
        className="ap-btn"
        disabled={!message}
        onClick={() => {
          if (!message) return;
          setSignature(toySignature(pub, message));
          setVerdict(null);
        }}
      >
        {s.sign}
      </button>
      {signature ? (
        <>
          <p>{labFill(s.signatureValue, { sig: signature })}</p>
          <p className="ap-toy-badge">{pack.path.toyBadge}</p>
        </>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="ap-btn"
          disabled={!signature || !currentId}
          onClick={() => {
            if (!signature || !currentId) return;
            setVerdict(toySignatureMatches(signature, pub, currentId) ? "ok" : "fail");
          }}
        >
          {s.verify}
        </button>
        <button
          type="button"
          className="ap-btn"
          disabled={!message || !signature || changed}
          onClick={() => {
            setChanged(true);
            setVerdict(null);
          }}
        >
          {s.changeWord}
        </button>
      </div>
      {verdict ? (
        <p className={verdict === "ok" ? "ap-ok rounded-md p-3" : "ap-warn rounded-md p-3"} aria-live="polite">
          {verdict === "ok" ? `✓ ${s.verifyOk}` : `✕ ${s.verifyFail}`}
          {verdict === "fail" && currentId ? ` ${s.signatureValue.replace("{sig}", toySignature(pub, currentId))}` : ""}
        </p>
      ) : null}
    </div>
  );
}
