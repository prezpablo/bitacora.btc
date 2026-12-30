import {
  parseCoinGeckoFx,
  quoteFromSnapshot,
  staticWalletFx,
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
  write: (rates: WalletFxRates, at: number) => void;
  fetchRaw: () => Promise<unknown>;
};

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

export async function loadWalletFx(store: WalletFxStore = defaultStore): Promise<WalletFxQuote> {
  const now = store.now();
  const snap = store.read();
  if (snap && walletFxFresh(snap.at, now)) return quoteFromSnapshot(snap.at, snap.data);
  if (store === defaultStore && inflight) return inflight;
  const job = (async () => {
    try {
      const rates = parseCoinGeckoFx(await store.fetchRaw());
      if (!rates) throw new Error("wallet-fx invalid");
      const at = store.now();
      store.write(rates, at);
      return quoteFromSnapshot(at, rates);
    } catch {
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
