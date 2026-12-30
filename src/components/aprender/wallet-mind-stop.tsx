import { useState } from "react";
import { tCopy } from "@/content/aprender/copy";
import { labFor } from "@/content/aprender/laboratorio-load";
import { sceneById, unitsFor } from "@/content/aprender/load";
import { currencyById, isCurrencyId, type FxCurrency } from "@/domain/aprender-fx";
import { applyWalletRates } from "@/domain/wallet-fx";
import type { AprenderProgress, Certainty, WalletCurrency } from "@/domain/aprender-progress";
import { modulesFor } from "@/content/aprender/modules-load";
import type { ToyPrivate } from "@/domain/toy-keys";
import type { AppLang } from "@/lib/locale";
import { AmountEquiv } from "./amount-equiv";
import { ChoiceCheck } from "./choice-check";
import { CurrencySelector } from "./currency-selector";
import { FxRateNote } from "./fx-rate-note";
import { useWalletFx } from "./use-wallet-fx";
import { LabSeal, PressedMark } from "./lab-intro";
import { ToySignDemo } from "./toy-sign-demo";
import { WorkbenchSim } from "./workbench-sim";

export function WalletMindStop({
  lang,
  progress,
  toyKey,
  currency,
  onCurrency,
  onSealScene,
  onDone,
}: {
  lang: AppLang;
  progress: AprenderProgress;
  toyKey: ToyPrivate | null;
  currency: WalletCurrency;
  onCurrency: (currency: WalletCurrency) => void;
  onSealScene: (sceneId: string, result: { accuracy: boolean; perfect: boolean; certainty: Certainty }) => void;
  onDone: () => void;
}) {
  const pack = labFor(lang);
  const s = pack.stop3;
  const labels = unitsFor(lang).ui.certainty;
  const fx = modulesFor(lang).modules.walletSim.currencyConversion;
  const fxState = useWalletFx();
  const quote = fxState.quote;
  const currencies = applyWalletRates(fx.currencies as FxCurrency[], quote.rates);
  const selected = currencyById(currencies, currency);
  const [card, setCard] = useState<"keys" | "sign" | "track" | null>(null);
  const [review, setReview] = useState(false);
  const scene = sceneById(lang, "u2-s1-que-es-billetera");

  return (
    <section className="ap-card space-y-4" id="parada-3" aria-labelledby="parada-3-title">
      <LabSeal text={pack.intro.seal} />
      <h3 id="parada-3-title" tabIndex={-1} className="font-display text-lg font-bold">
        {s.title}
      </h3>
      <p className="ap-measure">{s.lead}</p>
      <div className="grid gap-2 sm:grid-cols-3">
        <button type="button" className="ap-btn" aria-pressed={card === "keys"} onClick={() => setCard("keys")}>
          <PressedMark on={card === "keys"} />
          {s.cardKeys}
        </button>
        <button type="button" className="ap-btn" aria-pressed={card === "sign"} onClick={() => setCard("sign")}>
          <PressedMark on={card === "sign"} />
          {s.cardSign}
        </button>
        <button type="button" className="ap-btn" aria-pressed={card === "track"} onClick={() => setCard("track")}>
          <PressedMark on={card === "track"} />
          {s.cardTrack}
        </button>
      </div>
      {card === "keys" ? <p className="ap-measure">{s.cardKeysText}</p> : null}
      {card === "sign" ? <p className="ap-measure">{s.cardSignText}</p> : null}
      {card === "track" ? <p className="ap-measure">{s.cardTrackText}</p> : null}
      <ToySignDemo lang={lang} toyKey={toyKey} />
      <div className="space-y-2">
        <h4 className="font-bold">{s.utxoTitle}</h4>
        <p>{s.utxoLead}</p>
        <CurrencySelector
          label={fx.selectorLabel}
          currencies={currencies}
          value={currency}
          describedBy="stop3-fx-rate"
          onChange={(id) => {
            if (isCurrencyId(id)) onCurrency(id);
          }}
        />
        <FxRateNote lang={lang} quote={quote} loading={fxState.loading} id="stop3-fx-rate" />
        {quote.source === "static" ? <p className="ap-measure text-sm">{fx.disclaimer}</p> : null}
        <AmountEquiv lang={lang} sats={80_000} currency={selected} label={s.utxoPiece} />
        <AmountEquiv lang={lang} sats={40_000} currency={selected} label={s.utxoPiece} />
      </div>
      <p className="ap-measure">{s.reveal}</p>
      <button type="button" className="ap-btn" onClick={() => setReview((v) => !v)}>
        {s.reviewU2S1}
        {progress.findings.some((f) => f.sceneId === "u2-s1-que-es-billetera") ? ` · ${pack.path.doneInNotebook}` : ""}
      </button>
      {review && scene && scene.interactive.type === "workbench_options" ? (
        <WorkbenchSim
          lang={lang}
          scene={scene as typeof scene & { interactive: { type: "workbench_options"; options: { id: string; label: string; effect: string; isCorrect: boolean; why: string }[] } }}
          labels={labels}
          fakeNotice={unitsFor(lang).ui.fakeDataNotice}
          mode={progress.mode}
          onSealed={(result) => onSealScene(scene.id, result)}
        />
      ) : null}
      <ChoiceCheck
        lang={lang}
        labels={labels}
        prompt={s.checkPrompt}
        options={s.checkOptions}
        correctIndex={0}
        verifyLabel={pack.path.verify}
        needLabel={tCopy(lang, "verifyNeed")}
        okText={s.checkOk}
        retryText={s.checkRetry}
        name="stop3-check"
        onVerified={() => onDone()}
      />
    </section>
  );
}
