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
import type { AppLang } from "@/lib/locale";
import { AmountEquiv } from "./amount-equiv";
import { CurrencySelector } from "./currency-selector";
import { ExampleNotice } from "./example-notice";

export function WalletSim({
  lang,
  currency,
  onCurrency,
  onTried,
  onQuestion,
}: {
  lang: AppLang;
  currency: CurrencyId;
  onCurrency: (id: CurrencyId) => void;
  onTried: (kind: "onchain" | "lightning", id: string) => void;
  onQuestion: (id: string, choice: number, correct: boolean) => void;
}) {
  const pack = modulesFor(lang);
  const sim = pack.modules.walletSim;
  const fx = sim.currencyConversion;
  const currencies = fx.currencies as FxCurrency[];
  const selected = currencyById(currencies, currency);
  const labels = fx.labels;
  const [state, setState] = useState<WalletSimState>(initialWalletState);
  const [hint, setHint] = useState("");
  const [live, setLive] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [answerHint, setAnswerHint] = useState<Record<string, string>>({});

  const preset = sim.onchainPresets.find((row) => row.id === state.selectedPresetId);
  const tier = sim.feeTiers.find((row) => row.id === state.feeTier)!;
  const invoice = sim.lightningInvoices.find((row) => row.id === state.selectedInvoiceId);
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
      setLive(tCopy(lang, "walletFailedLocalLead"));
    } else {
      setLive(`${tCopy(lang, "walletFailed")}. ${tCopy(lang, "lnFailSafe")}`);
    }
  };

  const failRoute = () => {
    setHint("");
    setState((cur) => applyLightningNoLiquidity(cur, sim.noLiquidityCase.id));
    onTried("lightning", sim.noLiquidityCase.id);
    setLive(`${tCopy(lang, "walletFailed")}. ${sim.noLiquidityCase.explanation} ${tCopy(lang, "lnFailSafe")}`);
  };

  return (
    <section className="ap-card space-y-4" id="wallet-sim" aria-labelledby="wallet-sim-title">
      <h3 id="wallet-sim-title" tabIndex={-1} className="font-display text-lg font-bold">
        {sim.title}
      </h3>
      <p className="ap-measure">{sim.objective}</p>
      <ExampleNotice lang={lang} notice={pack.syntheticDataNotice} />
      <p className="ap-measure text-sm">{tCopy(lang, "walletNoInputs")}</p>

      <CurrencySelector
        label={fx.selectorLabel}
        currencies={currencies}
        value={currency}
        onChange={(id) => {
          if (isCurrencyId(id)) onCurrency(id);
        }}
      />
      <p className="ap-fx">{tCopy(lang, "fxReference")}</p>
      <p className="font-medium">{fx.rateLabel}</p>
      <p className="ap-measure text-sm">{fx.disclaimer}</p>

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
          {tCopy(lang, "walletOnchain")}
        </button>
        <button
          type="button"
          className="ap-btn"
          aria-pressed={state.tab === "lightning"}
          onClick={() => setState((cur) => ({ ...cur, tab: "lightning" }))}
        >
          {tCopy(lang, "walletLightning")}
        </button>
      </div>

      {state.tab === "onchain" ? (
        <div className="space-y-3">
          <div role="radiogroup" aria-label={tCopy(lang, "walletPresetAria")} className="space-y-2">
            {sim.onchainPresets.map((row) => (
              <label
                key={row.id}
                className="ap-touch flex min-h-14 cursor-pointer items-start gap-3 rounded-md border border-[#8a847c] bg-white p-3"
              >
                <input
                  type="radio"
                  name="wallet-preset"
                  checked={state.selectedPresetId === row.id}
                  onChange={() => setState((cur) => ({ ...cur, selectedPresetId: row.id, tx: null }))}
                />
                <span>
                  <span className="font-medium">{row.label}</span>
                  <span className="mt-1 block ap-hash text-sm">{row.address}</span>
                  <AmountEquiv lang={lang} sats={row.suggestedSats} currency={selected} label={labels.presetAmount} />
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
              <label
                key={row.id}
                className="ap-touch flex min-h-14 cursor-pointer items-start gap-3 rounded-md border border-[#8a847c] bg-white p-3"
              >
                <input
                  type="radio"
                  name="wallet-invoice"
                  checked={state.selectedInvoiceId === row.id}
                  onChange={() => setState((cur) => ({ ...cur, selectedInvoiceId: row.id, lightningResult: null }))}
                />
                <span>
                  <span className="font-medium">{row.label}</span>
                  <span className="mt-1 block ap-hash text-sm">{row.invoice}</span>
                  <AmountEquiv lang={lang} sats={row.sats} currency={selected} label={labels.invoiceAmount} />
                  <AmountEquiv lang={lang} sats={row.feeSats} currency={selected} label={labels.routingFee} />
                  <span className="mt-1 block text-sm">
                    {tCopy(lang, "walletHops", { n: row.hops })} · {tCopy(lang, "walletExpiry", { time: row.expiry })}
                  </span>
                </span>
              </label>
            ))}
          </div>
          {invoice ? (
            <div className="space-y-2 rounded-md bg-[#efece7] p-3">
              <AmountEquiv
                lang={lang}
                sats={invoice.sats + invoice.feeSats}
                currency={selected}
                label={labels.totalDebit}
              />
              <ol className="ap-hops">
                <li>{tCopy(lang, "lnYou")}</li>
                <li>{tCopy(lang, "lnNodeA")}</li>
                {invoice.hops > 2 ? <li>{tCopy(lang, "lnNodeB")}</li> : null}
                <li>{tCopy(lang, "lnMerchant")}</li>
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
                <>
                  <p>{sim.noLiquidityCase.explanation}</p>
                  <p>{tCopy(lang, "lnFailSafe")}</p>
                </>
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
        <h4 className="font-bold">{tCopy(lang, "walletQuestions")}</h4>
        {sim.verificationQuestions.map((q) => (
          <fieldset key={q.id} className="space-y-2">
            <legend className="font-medium">{q.prompt}</legend>
            {q.options.map((opt, idx) => (
              <label key={opt} className="ap-touch flex cursor-pointer items-start gap-2">
                <input
                  type="radio"
                  name={q.id}
                  checked={answers[q.id] === idx}
                  onChange={() => setAnswers((cur) => ({ ...cur, [q.id]: idx }))}
                />
                <span>{opt}</span>
              </label>
            ))}
            <button
              type="button"
              className="ap-btn"
              onClick={() => {
                const choice = answers[q.id];
                if (choice === undefined) {
                  setAnswerHint((cur) => ({ ...cur, [q.id]: tCopy(lang, "walletNeedAnswer") }));
                  return;
                }
                const correct = choice === q.correct;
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
              <p className={answers[q.id] === q.correct ? "ap-ok rounded-md p-3" : "ap-warn rounded-md p-3"}>
                {answers[q.id] === q.correct ? "✓ " : "! "}
                {q.why}
              </p>
            ) : null}
          </fieldset>
        ))}
      </div>

      <button
        type="button"
        className="ap-btn"
        onClick={() => {
          setState((cur) => resetWallet(cur));
          setHint("");
          setAnswerHint({});
          setLive(tCopy(lang, "walletReset"));
        }}
      >
        {tCopy(lang, "walletReset")}
      </button>
    </section>
  );
}
