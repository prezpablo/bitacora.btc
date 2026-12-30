import {
  parseCoinGeckoFx,
  quoteFromSnapshot,
  staticWalletFx,
  WALLET_FX_RETRY_MS,
  WALLET_FX_TTL_MS,
  walletFxFresh,
  type WalletFxQuote,
  type WalletFxRates,
} from "@/domain/wallet-fx";
import { fetchWalletFxJson } from "./extra-feeds";
import { readLast, writeLast } from "./last-known.server";

const KEY = "wallet-fx";

export type WalletFxStore = {
  now: () => number;
  read: () => { at: number; data: WalletFxRates } | null;
  write: (rates: WalletFxRates, at: number) => boolean;
  fetchRaw: () => Promise<unknown>;
};

type FxMemory = {
  lastFailAt: number | null;
  lastSuccessAt: number | null;
  lastSuccess: WalletFxQuote | null;
};

const memories = new WeakMap<WalletFxStore, FxMemory>();

function memoryFor(store: WalletFxStore): FxMemory {
  const existing = memories.get(store);
  if (existing) return existing;
  const created: FxMemory = { lastFailAt: null, lastSuccessAt: null, lastSuccess: null };
  memories.set(store, created);
  return created;
}

const defaultStore: WalletFxStore = {
  now: () => Date.now(),
  read: () => {
    const snap = readLast<WalletFxRates>(KEY);
    if (!snap) return null;
    const rates = parseCoinGeckoFx({
      bitcoin: {
        usd: snap.data.USD,
        uyu: snap.data.UYU,
        ars: snap.data.ARS,
        brl: snap.data.BRL,
        mxn: snap.data.MXN,
        clp: snap.data.CLP,
        cop: snap.data.COP,
      },
    });
    if (!rates) return null;
    return { at: snap.at, data: rates };
  },
  write: (rates) => writeLast(KEY, rates),
  fetchRaw: () => fetchWalletFxJson(),
};

let inflight: Promise<WalletFxQuote> | null = null;

function heldQuote(store: WalletFxStore, now: number): WalletFxQuote | null {
  const snap = store.read();
  if (snap && walletFxFresh(snap.at, now)) return quoteFromSnapshot(snap.at, snap.data);
  const mem = memoryFor(store);
  if (mem.lastSuccess && mem.lastSuccessAt != null && now - mem.lastSuccessAt < WALLET_FX_TTL_MS) {
    return mem.lastSuccess;
  }
  if (mem.lastFailAt != null && now - mem.lastFailAt < WALLET_FX_RETRY_MS) {
    if (snap) return quoteFromSnapshot(snap.at, snap.data);
    return staticWalletFx();
  }
  return null;
}

export async function loadWalletFx(store: WalletFxStore = defaultStore): Promise<WalletFxQuote> {
  const now = store.now();
  const held = heldQuote(store, now);
  if (held) return held;
  if (store === defaultStore && inflight) return inflight;
  const job = (async () => {
    const mem = memoryFor(store);
    try {
      const rates = parseCoinGeckoFx(await store.fetchRaw());
      if (!rates) throw new Error("wallet-fx invalid");
      const at = store.now();
      const wrote = store.write(rates, at);
      const quote = quoteFromSnapshot(at, rates);
      mem.lastSuccess = quote;
      mem.lastSuccessAt = at;
      if (!wrote) mem.lastFailAt = at;
      return quote;
    } catch {
      mem.lastFailAt = store.now();
      const snap = store.read();
      if (snap) return quoteFromSnapshot(snap.at, snap.data);
      return staticWalletFx();
    }
  })();
  if (store === defaultStore) {
    inflight = job.finally(() => {
      inflight = null;
    });
    return inflight;
  }
  return job;
}
