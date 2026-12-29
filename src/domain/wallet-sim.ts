export const INITIAL_ONCHAIN_SATS = 250_000;
export const CHANNEL_CAPACITY_SATS = 120_000;
export const INITIAL_OUTBOUND_SATS = 80_000;
export const INITIAL_INBOUND_SATS = 40_000;
export const INITIAL_LIGHTNING_SATS = 80_000;

export type FeeTierId = "baja" | "media" | "alta";
export type Confirmations = 0 | 1 | 6;
export type WalletTab = "onchain" | "lightning";

export type OnchainPlan = {
  ok: true;
  inputSats: number;
  paymentSats: number;
  feeSats: number;
  changeSats: number;
  vbytes: number;
  satPerVb: number;
  updatedSats: number;
};

export type OnchainReject = {
  ok: false;
  reason: "insufficient";
  inputSats: number;
  paymentSats: number;
  feeSats: number;
};

export type OnchainTx = OnchainPlan & {
  presetId: string;
  confirmations: Confirmations;
};

export type LightningPaid = {
  kind: "paid";
  invoiceId: string;
  amountSats: number;
  feeSats: number;
  debitSats: number;
  hops: number;
  outboundSats: number;
  inboundSats: number;
};

export type LightningFailed = {
  kind: "failed";
  invoiceId: string;
  outboundSats: number;
  inboundSats: number;
};

export type WalletSimState = {
  tab: WalletTab;
  onchainSats: number;
  outboundSats: number;
  inboundSats: number;
  selectedPresetId: string | null;
  feeTier: FeeTierId;
  tx: OnchainTx | null;
  selectedInvoiceId: string | null;
  lightningResult: LightningPaid | LightningFailed | null;
};

export function initialWalletState(): WalletSimState {
  return {
    tab: "onchain",
    onchainSats: INITIAL_ONCHAIN_SATS,
    outboundSats: INITIAL_OUTBOUND_SATS,
    inboundSats: INITIAL_INBOUND_SATS,
    selectedPresetId: null,
    feeTier: "media",
    tx: null,
    selectedInvoiceId: null,
    lightningResult: null,
  };
}

export function feeFor(vbytes: number, satPerVb: number): number {
  return vbytes * satPerVb;
}

export function planOnchainSend(
  balanceSats: number,
  paymentSats: number,
  vbytes: number,
  satPerVb: number,
): OnchainPlan | OnchainReject {
  const feeSats = feeFor(vbytes, satPerVb);
  if (paymentSats + feeSats > balanceSats) {
    return { ok: false, reason: "insufficient", inputSats: balanceSats, paymentSats, feeSats };
  }
  const changeSats = balanceSats - paymentSats - feeSats;
  return {
    ok: true,
    inputSats: balanceSats,
    paymentSats,
    feeSats,
    changeSats,
    vbytes,
    satPerVb,
    updatedSats: changeSats,
  };
}

export function applyOnchainSend(state: WalletSimState, plan: OnchainPlan, presetId: string): WalletSimState {
  return {
    ...state,
    onchainSats: plan.updatedSats,
    tx: { ...plan, presetId, confirmations: 0 },
  };
}

export function setConfirmations(state: WalletSimState, confirmations: Confirmations): WalletSimState {
  if (!state.tx) return state;
  if (confirmations !== 0 && confirmations !== 1 && confirmations !== 6) return state;
  if (confirmations < state.tx.confirmations) return state;
  return { ...state, tx: { ...state.tx, confirmations } };
}

export function canPayLightning(outboundSats: number, amountSats: number, feeSats: number): boolean {
  return amountSats + feeSats <= outboundSats;
}

export function applyLightningPay(
  state: WalletSimState,
  invoice: { id: string; sats: number; feeSats: number; hops: number },
): WalletSimState {
  const debitSats = invoice.sats + invoice.feeSats;
  if (!canPayLightning(state.outboundSats, invoice.sats, invoice.feeSats)) {
    return {
      ...state,
      selectedInvoiceId: invoice.id,
      lightningResult: {
        kind: "failed",
        invoiceId: invoice.id,
        outboundSats: state.outboundSats,
        inboundSats: state.inboundSats,
      },
    };
  }
  const outboundSats = state.outboundSats - debitSats;
  const inboundSats = CHANNEL_CAPACITY_SATS - outboundSats;
  return {
    ...state,
    outboundSats,
    inboundSats,
    selectedInvoiceId: invoice.id,
    lightningResult: {
      kind: "paid",
      invoiceId: invoice.id,
      amountSats: invoice.sats,
      feeSats: invoice.feeSats,
      debitSats,
      hops: invoice.hops,
      outboundSats,
      inboundSats,
    },
  };
}

/** Intermediate hop lacks liquidity: payment fails atomically, balances stay put. */
export function applyLightningNoLiquidity(state: WalletSimState, caseId: string): WalletSimState {
  return {
    ...state,
    selectedInvoiceId: caseId,
    lightningResult: {
      kind: "failed",
      invoiceId: caseId,
      outboundSats: state.outboundSats,
      inboundSats: state.inboundSats,
    },
  };
}

export function resetWallet(state: WalletSimState): WalletSimState {
  return { ...initialWalletState(), tab: state.tab };
}
