import { useEffect, useMemo, useState } from "react";
import { tCopy } from "@/content/aprender/copy";
import { modulesFor } from "@/content/aprender/modules-load";
import {
  currencyById,
  formatEquivalent,
  formatLocal,
  formatSats,
  isCurrencyId,
  type CurrencyId,
  type FxCurrency,
} from "@/domain/aprender-fx";
import { applyWalletRates } from "@/domain/wallet-fx";
import {
  applyLightningNoLiquidity,
  applyLightningPay,
  applyOnchainSend,
  CHANNEL_CAPACITY_SATS,
  feeFor,
  initialWalletState,
  planOnchainSend,
  resetWallet,
  setConfirmations,
  type FeeTierId,
  type WalletSimState,
} from "@/domain/wallet-sim";
import { choiceMatches, shuffleStable } from "@/domain/aprender-checks";
import type { Certainty } from "@/domain/aprender-progress";
import type { AppLang } from "@/lib/locale";
import { AmountEquiv } from "./amount-equiv";
import { CertaintyMeter } from "./certainty-meter";
import { CurrencySelector } from "./currency-selector";
import { DeepDive } from "./deep-dive";
import { ExampleNotice } from "./example-notice";
import { FxRateNote } from "./fx-rate-note";
import { useWalletFx } from "./use-wallet-fx";

export function WalletSim({
  lang,
  currency,
  certaintyLabels,
  onCurrency,
  onTried,
  onQuestion,
}: {
  lang: AppLang;
  currency: CurrencyId;
  certaintyLabels: { sure: string; hunch: string; try: string };
  onCurrency: (id: CurrencyId) => void;
  onTried: (kind: "onchain" | "lightning", id: string) => void;
  onQuestion: (id: string, choice: number, correct: boolean) => void;
}) {
  const pack = modulesFor(lang);
  const sim = pack.modules.walletSim;
  const fx = sim.currencyConversion;
  const fxState = useWalletFx();
  const quote = fxState.quote;
  const currencies = applyWalletRates(fx.currencies as FxCurrency[], quote.rates);
  const selected = currencyById(currencies, currency);
  const labels = fx.labels;
  const [state, setState] = useState<WalletSimState>(initialWalletState);
  const [hint, setHint] = useState("");
  const [live, setLive] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [certainty, setCertainty] = useState<Record<string, Certainty | null>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [answerHint, setAnswerHint] = useState<Record<string, string>>({});
  const [whatIf, setWhatIf] = useState("");

  const preset = sim.onchainPresets.find((row) => row.id === state.selectedPresetId);
  const tier = sim.feeTiers.find((row) => row.id === state.feeTier)!;
  const invoice = sim.lightningInvoices.find((row) => row.id === state.selectedInvoiceId);
  const routeFailed = state.lightningResult?.kind === "failed" && state.lightningResult.reason === "route";
  const routeHops = invoice?.hops ?? (routeFailed ? 3 : null);
  const plan = useMemo(() => {
    if (state.tx) return state.tx;
    if (!preset) return null;
    return planOnchainSend(state.onchainSats, preset.suggestedSats, preset.vbytes, tier.satPerVb);
  }, [preset, state.onchainSats, state.tx, tier.satPerVb]);

  const line = (sats: number) => formatEquivalent(sats, selected, lang).line;
  useEffect(() => {
    document.getElementById("wallet-sim-title")?.focus();
  }, []);

  const simulateOnchain = () => {
    if (!preset) {
      setHint(tCopy(lang, "walletNeedPreset"));
      return;
    }
    const nextPlan = planOnchainSend(state.onchainSats, preset.suggestedSats, preset.vbytes, tier.satPerVb);
    if (!nextPlan.ok) {
      setHint(tCopy(lang, "walletInsufficient"));
      return;
    }
    setHint("");
    setState((cur) => applyOnchainSend({ ...cur, tx: null }, nextPlan, preset.id));
    onTried("onchain", preset.id);
    setLive(
      `${tCopy(lang, "walletMempool")}. ${labels.change}: ${line(nextPlan.changeSats)}. ${labels.updatedBalance}: ${line(nextPlan.updatedSats)}.`,
    );
  };

  const payInvoice = () => {
    if (!invoice) {
      setHint(tCopy(lang, "walletNeedInvoice"));
      return;
    }
    if (state.paidInvoiceIds.includes(invoice.id)) {
      setHint(tCopy(lang, "walletAlreadyPaid"));
      return;
    }
    setHint("");
    const next = applyLightningPay(state, invoice);
    setState((cur) => applyLightningPay(cur, invoice));
    onTried("lightning", invoice.id);
    if (next.lightningResult?.kind === "paid") {
      setLive(
        `${tCopy(lang, "walletPaid")}. ${labels.updatedChannelBalance}: ${line(next.outboundSats)}.`,
      );
    } else if (next.lightningResult?.kind === "failed" && next.lightningResult.reason === "local_outbound") {
      setLive(`${tCopy(lang, "walletFailedLocal")}. ${tCopy(lang, "walletFailedLocalLead")}`);
    } else {
      setLive(`${tCopy(lang, "walletFailed")} ${sim.noLiquidityCase.explanation}`);
    }
  };

  const failRoute = () => {
    setHint("");
    setState((cur) => applyLightningNoLiquidity(cur, sim.noLiquidityCase.id));
    onTried("lightning", sim.noLiquidityCase.id);
    setLive(`${tCopy(lang, "walletFailed")} ${sim.noLiquidityCase.explanation}`);
  };

  return (
    <section className="ap-card space-y-4" id="wallet-sim" aria-labelledby="wallet-sim-title">
      <h3 id="wallet-sim-title" tabIndex={-1} className="font-display text-lg font-bold">
        {sim.title}
      </h3>
      <p className="ap-measure">{sim.objective}</p>
      <ExampleNotice lang={lang} />

      <CurrencySelector
        label={fx.selectorLabel}
        currencies={currencies}
        value={currency}
        describedBy="wallet-fx-rate"
        onChange={(id) => {
          if (isCurrencyId(id)) onCurrency(id);
        }}
      />
      <FxRateNote lang={lang} quote={quote} loading={fxState.loading} id="wallet-fx-rate" />
      {quote.source === "static" ? <p className="ap-measure text-sm">{fx.disclaimer}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <AmountEquiv lang={lang} sats={state.onchainSats} currency={selected} label={labels.onchainBalance} />
        <AmountEquiv lang={lang} sats={CHANNEL_CAPACITY_SATS} currency={selected} label={labels.channelCapacity} />
        <AmountEquiv lang={lang} sats={state.outboundSats} currency={selected} label={labels.outboundLiquidity} />
        <AmountEquiv lang={lang} sats={state.inboundSats} currency={selected} label={labels.inboundLiquidity} />
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label={tCopy(lang, "walletTabAria")}>
        <button
          type="button"
          className="ap-btn"
          aria-pressed={state.tab === "onchain"}
          onClick={() => setState((cur) => ({ ...cur, tab: "onchain" }))}
        >
          {state.tab === "onchain" ? <span aria-hidden="true">✓ </span> : null}
          {tCopy(lang, "walletOnchain")}
        </button>
        <button
          type="button"
          className="ap-btn"
          aria-pressed={state.tab === "lightning"}
          onClick={() => setState((cur) => ({ ...cur, tab: "lightning" }))}
        >
          {state.tab === "lightning" ? <span aria-hidden="true">✓ </span> : null}
          {tCopy(lang, "walletLightning")}
        </button>
      </div>

      {state.tab === "onchain" ? (
        <div className="space-y-3">
          <div role="radiogroup" aria-label={tCopy(lang, "walletPresetAria")} className="space-y-2">
            {sim.onchainPresets.map((row) => (
              <label key={row.id} className="ap-touch ap-choice min-h-14 cursor-pointer">
                <input
                  type="radio"
                  name="wallet-preset"
                  checked={state.selectedPresetId === row.id}
                  onChange={() => setState((cur) => ({ ...cur, selectedPresetId: row.id, tx: null }))}
                />
                <span className="font-bold">{row.label}</span>
                <span className="ap-choice-details">
                  <span className="ap-hash block text-sm">{row.address}</span>
                  <AmountEquiv
                    lang={lang}
                    sats={row.suggestedSats}
                    currency={selected}
                    label={labels.presetAmount}
                    hideLabel
                  />
                </span>
              </label>
            ))}
          </div>
          <div role="radiogroup" aria-label={tCopy(lang, "walletFeeAria")} className="flex flex-wrap gap-2">
            {sim.feeTiers.map((row) => (
              <label key={row.id} className="ap-touch ap-btn inline-flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="wallet-fee"
                  checked={state.feeTier === row.id}
                  onChange={() => setState((cur) => ({ ...cur, feeTier: row.id as FeeTierId, tx: null }))}
                />
                {row.label} · {row.satPerVb} sat/vB · {formatSats(feeFor(sim.onchainPresets[0]!.vbytes, row.satPerVb), lang)} sats · ≈ {formatLocal(feeFor(sim.onchainPresets[0]!.vbytes, row.satPerVb), selected, lang)} · {row.eta} {tCopy(lang, "feeEtaNote")}
              </label>
            ))}
          </div>
          {plan && plan.ok ? (
            <div className="space-y-2 rounded-md bg-[#efece7] p-3">
              <AmountEquiv lang={lang} sats={plan.inputSats} currency={selected} label={labels.utxoInput} />
              <AmountEquiv lang={lang} sats={plan.paymentSats} currency={selected} label={labels.payment} />
              <AmountEquiv lang={lang} sats={plan.feeSats} currency={selected} label={labels.estimatedFee} />
              <AmountEquiv lang={lang} sats={plan.changeSats} currency={selected} label={labels.change} />
              <p className="ap-muted text-sm">
                {plan.vbytes} {tCopy(lang, "vbytesLabel")} · {plan.satPerVb} sat/vB
              </p>
            </div>
          ) : null}
          {hint && state.tab === "onchain" ? (
            <p className="ap-warn rounded-md p-3" role="status">
              {hint}
            </p>
          ) : null}
          <button
            type="button"
            className="ap-btn ap-btn-primary"
            aria-disabled={!preset}
            onClick={simulateOnchain}
          >
            {tCopy(lang, "walletSimulate")}
          </button>
          {state.tx ? (
            <div className="space-y-2">
              <p className={state.tx.confirmations === 0 ? "ap-warn rounded-md p-3" : "ap-ok rounded-md p-3"}>
                <span aria-hidden="true">{state.tx.confirmations === 0 ? "… " : "✓ "}</span>
                {state.tx.confirmations === 0
                  ? tCopy(lang, "walletMempool")
                  : state.tx.confirmations === 1
                    ? tCopy(lang, "walletConf1")
                    : tCopy(lang, "walletConf6")}
              </p>
              <AmountEquiv lang={lang} sats={state.tx.changeSats} currency={selected} label={labels.change} />
              <AmountEquiv lang={lang} sats={state.onchainSats} currency={selected} label={labels.updatedBalance} />
              <p className="ap-measure text-sm">{tCopy(lang, "confirmNote")}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="ap-btn"
                  onClick={() => {
                    setState((cur) => setConfirmations(cur, 1));
                    setLive(tCopy(lang, "walletConf1"));
                  }}
                >
                  {tCopy(lang, "walletSee1")}
                </button>
                <button
                  type="button"
                  className="ap-btn"
                  onClick={() => {
                    setState((cur) => setConfirmations(cur, 6));
                    setLive(tCopy(lang, "walletConf6"));
                  }}
                >
                  {tCopy(lang, "walletSee6")}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-3">
          <div
            className="ap-channel"
            role="img"
            aria-label={`${labels.outboundLiquidity}: ${line(state.outboundSats)}. ${labels.inboundLiquidity}: ${line(state.inboundSats)}.`}
          >
            <span
              className="ap-channel-out"
              style={{ width: `${Math.round((state.outboundSats / CHANNEL_CAPACITY_SATS) * 100)}%` }}
            />
            <span
              className="ap-channel-in"
              style={{ width: `${Math.round((state.inboundSats / CHANNEL_CAPACITY_SATS) * 100)}%` }}
            />
          </div>
          <div role="radiogroup" aria-label={tCopy(lang, "walletInvoiceAria")} className="space-y-2">
            {sim.lightningInvoices.map((row) => (
              <label key={row.id} className="ap-touch ap-choice min-h-14 cursor-pointer">
                <input
                  type="radio"
                  name="wallet-invoice"
                  checked={state.selectedInvoiceId === row.id}
                  onChange={() => setState((cur) => ({ ...cur, selectedInvoiceId: row.id, lightningResult: null }))}
                />
                <span className="font-bold">{row.label}</span>
                <span className="ap-choice-details">
                  <span className="ap-hash block text-sm">{row.invoice}</span>
                  <AmountEquiv lang={lang} sats={row.sats} currency={selected} label={labels.invoiceAmount} />
                  <AmountEquiv lang={lang} sats={row.feeSats} currency={selected} label={labels.routingFee} />
                  <span className="mt-1 block text-sm">
                    {tCopy(lang, "walletHops", { n: row.hops })} · {tCopy(lang, "walletExpiry", { time: row.expiry })}
                  </span>
                </span>
              </label>
            ))}
          </div>
          {invoice || routeHops ? (
            <div className="space-y-2 rounded-md bg-[#efece7] p-3">
              {invoice ? (
                <AmountEquiv
                  lang={lang}
                  sats={invoice.sats + invoice.feeSats}
                  currency={selected}
                  label={labels.totalDebit}
                />
              ) : null}
              <ol className="ap-hops" aria-label={tCopy(lang, "routeAria")}>
                <li>{tCopy(lang, "lnYou")}</li>
                <li data-state={routeFailed ? "failed" : undefined}>
                  {tCopy(lang, "lnNodeA")}
                  {routeFailed ? ` · ✕ ${tCopy(lang, "hopNoLiquidity")}` : null}
                </li>
                {(routeHops ?? 0) > 2 ? (
                  <li data-state={routeFailed ? "unsent" : undefined}>
                    {tCopy(lang, "lnNodeB")}
                    {routeFailed ? ` · ${tCopy(lang, "hopNotSent")}` : null}
                  </li>
                ) : null}
                <li data-state={routeFailed ? "unsent" : undefined}>
                  {tCopy(lang, "lnMerchant")}
                  {routeFailed ? ` · ${tCopy(lang, "hopNotSent")}` : null}
                </li>
              </ol>
            </div>
          ) : null}
          {hint && state.tab === "lightning" ? (
            <p className="ap-warn rounded-md p-3" role="status">
              {hint}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="ap-btn ap-btn-primary"
              aria-disabled={!invoice}
              onClick={payInvoice}
            >
            {tCopy(lang, "walletSimulateLightning")}
          </button>
          <button type="button" className="ap-btn" onClick={failRoute}>
              {sim.noLiquidityCase.label}
            </button>
          </div>
          {state.lightningResult?.kind === "paid" ? (
            <div className="ap-ok space-y-2 rounded-md p-3">
              <p>
                <span aria-hidden="true">✓ </span>
                <strong>{tCopy(lang, "statusIconOk")}: </strong>
                {tCopy(lang, "walletPaid")}
              </p>
              <AmountEquiv
                lang={lang}
                sats={state.outboundSats}
                currency={selected}
                label={labels.updatedChannelBalance}
              />
            </div>
          ) : null}
          {state.lightningResult?.kind === "failed" ? (
            <div className="ap-risk space-y-2 rounded-md p-3">
              <p>
                <span aria-hidden="true">✕ </span>
                <strong>{tCopy(lang, "statusIconFail")}: </strong>
                {state.lightningResult.reason === "local_outbound"
                  ? tCopy(lang, "walletFailedLocal")
                  : tCopy(lang, "walletFailed")}
              </p>
              {state.lightningResult.reason === "local_outbound" ? (
                <p>{tCopy(lang, "walletFailedLocalLead")}</p>
              ) : (
                <p>{sim.noLiquidityCase.explanation}</p>
              )}
              <AmountEquiv
                lang={lang}
                sats={state.outboundSats}
                currency={selected}
                label={labels.updatedChannelBalance}
              />
            </div>
          ) : null}
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {live}
      </p>

      <div className="space-y-3">
        <h4 className="font-bold">{tCopy(lang, "walletWhatIf")}</h4>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="ap-btn"
            onClick={() => {
              const over = planOnchainSend(state.onchainSats, state.onchainSats + 1, 141, 8);
              setHint("");
              setWhatIf(over.ok ? "" : tCopy(lang, "walletWhatIfOverResult"));
              setLive(tCopy(lang, "walletWhatIfOverResult"));
            }}
          >
            {tCopy(lang, "walletWhatIfOver")}
          </button>
          <button
            type="button"
            className="ap-btn"
            onClick={() => {
              const low = feeFor(141, 2);
              const high = feeFor(141, 20);
              const msg = tCopy(lang, "walletWhatIfFeeResult", {
                low: formatSats(low, lang),
                high: formatSats(high, lang),
              });
              setWhatIf(msg);
              setLive(msg);
            }}
          >
            {tCopy(lang, "walletWhatIfFee")}
          </button>
          <button
            type="button"
            className="ap-btn"
            onClick={() => {
              const invoice = sim.lightningInvoices.find((row) => row.id === "ln-compra");
              if (!invoice) return;
              const next = applyLightningPay({ ...state, tab: "lightning" }, invoice);
              setState(next);
              onTried("lightning", invoice.id);
              const paid = next.lightningResult?.kind === "paid";
              const msg = tCopy(lang, paid ? "walletWhatIfBigOk" : "walletWhatIfBigFail");
              setWhatIf(msg);
              setLive(msg);
            }}
          >
            {tCopy(lang, "walletWhatIfBig")}
          </button>
        </div>
        {whatIf ? (
          <p className="ap-measure rounded-md bg-[#efece7] p-3" aria-live="polite">
            {whatIf}
          </p>
        ) : null}
      </div>

      <div className="space-y-3">
        <h4 className="font-bold">{tCopy(lang, "walletQuestions")}</h4>
        {sim.verificationQuestions.map((q) => (
          <fieldset key={q.id} className="space-y-2">
            <legend className="font-medium">{q.prompt}</legend>
            {shuffleStable(
              q.options.map((text, index) => ({ text, index })),
              q.id,
            ).map((opt) => (
              <label key={opt.text} className="ap-touch ap-choice cursor-pointer">
                <input
                  type="radio"
                  name={q.id}
                  checked={answers[q.id] === opt.index}
                  onChange={() => setAnswers((cur) => ({ ...cur, [q.id]: opt.index }))}
                  disabled={Boolean(checked[q.id])}
                />
                <span>{opt.text}</span>
              </label>
            ))}
            <CertaintyMeter
              lang={lang}
              labels={certaintyLabels}
              value={certainty[q.id] ?? null}
              onChange={(next) => setCertainty((cur) => ({ ...cur, [q.id]: next }))}
              name={`cert-${q.id}`}
            />
            <button
              type="button"
              className="ap-btn"
              onClick={() => {
                const choice = answers[q.id];
                if (choice === undefined || !certainty[q.id]) {
                  setAnswerHint((cur) => ({ ...cur, [q.id]: tCopy(lang, "labVerifyNeed") }));
                  return;
                }
                const correct = choiceMatches(choice, q.correct);
                setAnswerHint((cur) => ({ ...cur, [q.id]: "" }));
                setChecked((cur) => ({ ...cur, [q.id]: true }));
                onQuestion(q.id, choice, correct);
                setLive(q.why);
              }}
            >
              {tCopy(lang, "checkAnswer")}
            </button>
            {answerHint[q.id] ? (
              <p className="ap-warn rounded-md p-3" role="status">
                {answerHint[q.id]}
              </p>
            ) : null}
            {checked[q.id] ? (
              <div className="space-y-2" aria-live="polite">
                <p className={answers[q.id] === q.correct ? "ap-ok rounded-md p-3" : "ap-warn rounded-md p-3"}>
                  <span aria-hidden="true">{answers[q.id] === q.correct ? "✓ " : "✕ "}</span>
                  {answers[q.id] === q.correct ? tCopy(lang, "reviewRight") : tCopy(lang, "reviewWrong")}
                </p>
                <p className="ap-ok rounded-md p-3">
                  <span aria-hidden="true">✓ </span>
                  {tCopy(lang, "correctOption")}: {q.options[q.correct]}. {q.why}
                </p>
              </div>
            ) : null}
          </fieldset>
        ))}
      </div>

      <DeepDive lang={lang} moduleId="wallet" />

      <button
        type="button"
        className="ap-btn"
        onClick={() => {
          setState((cur) => resetWallet(cur));
          setHint("");
          setAnswerHint({});
          setCertainty({});
          setWhatIf("");
          setLive(tCopy(lang, "walletReset"));
        }}
      >
        {tCopy(lang, "walletReset")}
      </button>
    </section>
  );
}
