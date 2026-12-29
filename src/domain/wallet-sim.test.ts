import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyLightningNoLiquidity,
  applyLightningPay,
  applyOnchainSend,
  feeFor,
  initialWalletState,
  planOnchainSend,
  setConfirmations,
} from "./wallet-sim.ts";

test("on-chain fee is bytes times sat/vB and change returns to the wallet", () => {
  assert.equal(feeFor(141, 8), 1128);
  const plan = planOnchainSend(250_000, 25_000, 141, 8);
  assert.equal(plan.ok, true);
  if (!plan.ok) return;
  assert.equal(plan.inputSats, 250_000);
  assert.equal(plan.paymentSats, 25_000);
  assert.equal(plan.feeSats, 1128);
  assert.equal(plan.changeSats, 223_872);
  assert.equal(plan.updatedSats, 223_872);
});

test("confirmations walk mempool → 1 → 6 without timers", () => {
  const plan = planOnchainSend(250_000, 25_000, 141, 8);
  assert.equal(plan.ok, true);
  if (!plan.ok) return;
  let state = applyOnchainSend(initialWalletState(), plan, "oc-mvd");
  assert.equal(state.tx?.confirmations, 0);
  assert.equal(state.onchainSats, 223_872);
  state = setConfirmations(state, 1);
  assert.equal(state.tx?.confirmations, 1);
  state = setConfirmations(state, 6);
  assert.equal(state.tx?.confirmations, 6);
  state = setConfirmations(state, 1);
  assert.equal(state.tx?.confirmations, 6);
});

test("a failed Lightning invoice leaves the channel balance unchanged", () => {
  const start = initialWalletState();
  const failed = applyLightningNoLiquidity(start, "ln-sin-liquidez");
  assert.equal(failed.lightningResult?.kind, "failed");
  if (failed.lightningResult?.kind === "failed") assert.equal(failed.lightningResult.reason, "route");
  assert.equal(failed.outboundSats, start.outboundSats);
  assert.equal(failed.inboundSats, start.inboundSats);
  assert.equal(failed.outboundSats, 80_000);
});

test("a Córdoba invoice fails locally when outbound cannot cover amount plus fee", () => {
  const invoice = { id: "ln-libros", sats: 28_000, feeSats: 3, hops: 3 };
  const start = { ...initialWalletState(), outboundSats: 23_994, inboundSats: 96_006 };
  const failed = applyLightningPay(start, invoice);
  assert.equal(failed.lightningResult?.kind, "failed");
  if (failed.lightningResult?.kind === "failed") assert.equal(failed.lightningResult.reason, "local_outbound");
  assert.equal(failed.outboundSats, 23_994);
  assert.equal(failed.inboundSats, 96_006);
});

test("on-chain planner rejects negative, NaN and unsafe amounts", () => {
  assert.equal(planOnchainSend(-1, 25_000, 141, 8).ok, false);
  assert.equal(planOnchainSend(250_000, Number.NaN, 141, 8).ok, false);
  assert.equal(planOnchainSend(250_000, 25_000, 141.5, 8).ok, false);
});

test("the same Lightning invoice cannot be paid twice", () => {
  const invoice = { id: "ln-cafe", sats: 12_500, feeSats: 2, hops: 2 };
  const once = applyLightningPay(initialWalletState(), invoice);
  const twice = applyLightningPay(once, invoice);
  assert.equal(twice.outboundSats, once.outboundSats);
  assert.deepEqual(twice.paidInvoiceIds, ["ln-cafe"]);
});

test("a 60.000-sat purchase succeeds on a fresh channel and fails after Córdoba", () => {
  const cordoba = { id: "ln-libros", sats: 28_000, feeSats: 3, hops: 3 };
  const compra = { id: "ln-compra", sats: 60_000, feeSats: 3, hops: 3 };
  const fresh = applyLightningPay(initialWalletState(), compra);
  assert.equal(fresh.lightningResult?.kind, "paid");
  assert.equal(fresh.outboundSats, 19_997);

  const afterCordoba = applyLightningPay(initialWalletState(), cordoba);
  assert.equal(afterCordoba.outboundSats, 51_997);
  const failed = applyLightningPay(afterCordoba, compra);
  assert.equal(failed.lightningResult?.kind, "failed");
  if (failed.lightningResult?.kind === "failed") assert.equal(failed.lightningResult.reason, "local_outbound");
  assert.equal(failed.outboundSats, 51_997);
  assert.equal(failed.inboundSats, afterCordoba.inboundSats);
});

test("a settled Lightning invoice moves outbound liquidity by amount plus fee", () => {
  const paid = applyLightningPay(initialWalletState(), {
    id: "ln-cafe",
    sats: 12_500,
    feeSats: 2,
    hops: 2,
  });
  assert.equal(paid.lightningResult?.kind, "paid");
  assert.equal(paid.outboundSats, 67_498);
  assert.equal(paid.inboundSats, 52_502);
});
