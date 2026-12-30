import { useState } from "react";
import { tCopy } from "@/content/aprender/copy";
import { labFill, labFor } from "@/content/aprender/laboratorio-load";
import { unitsFor } from "@/content/aprender/load";
import {
  isToyPrivate,
  nextDieFace,
  toyAddress,
  toyPublicKey,
  type ToyPrivate,
} from "@/domain/toy-keys";
import type { Certainty } from "@/domain/aprender-progress";
import type { AppLang } from "@/lib/locale";
import { LabSeal, PressedMark } from "./lab-intro";
import { OrderSteps } from "./order-steps";

export function ToyKeyLab({
  lang,
  onToyKey,
  onDone,
}: {
  lang: AppLang;
  onToyKey: (privateKey: ToyPrivate) => void;
  onDone: () => void;
}) {
  const pack = labFor(lang);
  const s = pack.stop1;
  const labels = unitsFor(lang).ui.certainty;
  const [rollIndex, setRollIndex] = useState(0);
  const [die, setDie] = useState<ToyPrivate | null>(null);
  const [priv, setPriv] = useState<ToyPrivate | null>(null);
  const [pub, setPub] = useState<string | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [live, setLive] = useState("");
  const [reveal, setReveal] = useState(false);
  const mixed = [s.stepPublic, s.stepRandom, s.stepAddress, s.stepPrivate];
  const ordered = [s.stepRandom, s.stepPrivate, s.stepPublic, s.stepAddress];

  const showDie = (face: ToyPrivate) => {
    setDie(face);
    setPriv(null);
    setPub(null);
    setAddress(null);
    setReveal(false);
    setLive(labFill(s.rolled, { n: face }));
  };

  return (
    <section className="ap-card space-y-4" id="parada-1" aria-labelledby="parada-1-title">
      <LabSeal text={pack.intro.seal} />
      <h3 id="parada-1-title" tabIndex={-1} className="font-display text-lg font-bold">
        {s.title}
      </h3>
      <p className="ap-toy-badge">{pack.path.toyBadge}</p>
      <p className="ap-measure">{s.lead}</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label={s.diceLabel}>
        {([1, 2, 3, 4, 5, 6] as const).map((face) => (
          <button key={face} type="button" className="ap-btn" aria-pressed={die === face} onClick={() => showDie(face)}>
            <PressedMark on={die === face} />
            {face}
          </button>
        ))}
        <button
          type="button"
          className="ap-btn ap-btn-primary"
          onClick={() => {
            const face = nextDieFace(rollIndex);
            setRollIndex((n) => n + 1);
            showDie(face);
          }}
        >
          {s.roll}
        </button>
      </div>
      <ol className="ap-toy-chain" aria-label={s.chainAria}>
        <li>
          <strong>{s.stepRandom}</strong>
          <div>{die ?? s.emptySlot}</div>
        </li>
        <li>
          <span className="sr-only">{s.forwardOnly}. </span>
          <strong>{s.stepPrivate}</strong>
          <div>{priv ? labFill(s.privateValue, { n: priv }) : s.emptySlot}</div>
          {priv ? <span className="ap-toy-badge">{pack.path.toyBadge}</span> : null}
        </li>
        <li>
          <span className="sr-only">{s.forwardOnly}. </span>
          <strong>{s.stepPublic}</strong>
          <div>{pub ? labFill(s.publicValue, { k: pub }) : s.emptySlot}</div>
          {pub ? <span className="ap-toy-badge">{pack.path.toyBadge}</span> : null}
        </li>
        <li>
          <span className="sr-only">{s.forwardOnly}. </span>
          <strong>{s.stepAddress}</strong>
          <div>{address ? labFill(s.addressValue, { address }) : s.emptySlot}</div>
          {address ? (
            <>
              <span className="ap-toy-badge">{pack.path.toyBadge}</span>
              <p className="text-sm">{s.addressNote}</p>
            </>
          ) : null}
        </li>
      </ol>
      <p className="ap-muted text-sm">{s.forwardOnly}</p>
      {die && !priv ? (
        <button
          type="button"
          className="ap-btn"
          onClick={() => {
            if (!isToyPrivate(die)) return;
            setPriv(die);
            onToyKey(die);
            setLive(labFill(s.privateValue, { n: die }));
          }}
        >
          {s.useAsPrivate}
        </button>
      ) : null}
      {priv && !pub ? (
        <button
          type="button"
          className="ap-btn"
          onClick={() => {
            const next = toyPublicKey(priv);
            setPub(next);
            setLive(labFill(s.publicValue, { k: next }));
          }}
        >
          {s.computePublic}
        </button>
      ) : null}
      {pub && !address ? (
        <button
          type="button"
          className="ap-btn"
          onClick={() => {
            const next = toyAddress(priv!);
            setAddress(next);
            setLive(labFill(s.addressValue, { address: next }));
          }}
        >
          {s.createAddress}
        </button>
      ) : null}
      {address ? (
        <button
          type="button"
          className="ap-btn"
          onClick={() => {
            setDie(null);
            setPriv(null);
            setPub(null);
            setAddress(null);
            setReveal(false);
          }}
        >
          {s.tryAnother}
        </button>
      ) : null}
      <details>
        <summary>{s.howComputed}</summary>
        <p className="ap-measure">{s.howComputedText}</p>
      </details>
      {address && pub ? (
        <div className="space-y-2">
          <button type="button" className="ap-btn" onClick={() => setReveal(true)}>
            {s.tryBack}
          </button>
          {reveal ? (
            <>
              <p>{labFill(s.backQuestion, { address, k: pub })}</p>
              <p className="ap-measure">{s.reveal}</p>
              <p className="ap-measure">{s.hashNote}</p>
            </>
          ) : null}
        </div>
      ) : null}
      <OrderSteps
        lang={lang}
        labels={labels}
        prompt={s.orderPrompt}
        steps={ordered}
        mixed={mixed}
        verifyLabel={pack.path.verify}
        needLabel={tCopy(lang, "verifyNeed")}
        okText={s.orderOk}
        retryText={s.orderRetry}
        onVerified={(_accuracy: boolean, _certainty: Certainty) => onDone()}
      />
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </section>
  );
}
