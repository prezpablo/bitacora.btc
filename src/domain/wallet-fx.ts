import { z } from "zod";
import { CURRENCY_IDS, type CurrencyId } from "@/domain/aprender-fx";
import { MARKET_ZONE } from "@/domain/market-clock";

export const WALLET_FX_TTL_MS = 24 * 60 * 60 * 1000;
export const WALLET_FX_RETRY_MS = 60 * 60 * 1000;

export const STATIC_WALLET_RATES: Record<CurrencyId, number> = {
  USD: 50_000,
  UYU: 2_000_000,
  ARS: 80_000_000,
  BRL: 280_000,
  MXN: 1_000_000,
  CLP: 50_000_000,
  COP: 170_000_000,
};

const positive = z.number().finite().positive();

export const CoinGeckoFxSchema = z
  .object({
    bitcoin: z
      .object({
        usd: positive,
        uyu: positive,
        ars: positive,
        brl: positive,
        mxn: positive,
        clp: positive,
        cop: positive,
      }),
  });

export type WalletFxRates = Record<CurrencyId, number>;

export type WalletFxQuote = {
  source: "coingecko" | "static";
  /** Snapshot instant. Null only for the static fallback. */
  at: number | null;
  rates: WalletFxRates;
};

const KEY_BY_ID: Record<CurrencyId, keyof z.infer<typeof CoinGeckoFxSchema>["bitcoin"]> = {
  USD: "usd",
  UYU: "uyu",
  ARS: "ars",
  BRL: "brl",
  MXN: "mxn",
  CLP: "clp",
  COP: "cop",
};

export function parseCoinGeckoFx(raw: unknown): WalletFxRates | null {
  const parsed = CoinGeckoFxSchema.safeParse(raw);
  if (!parsed.success) return null;
  const rates = {} as WalletFxRates;
  for (const id of CURRENCY_IDS) rates[id] = parsed.data.bitcoin[KEY_BY_ID[id]];
  return rates;
}

export function staticWalletFx(): WalletFxQuote {
  return { source: "static", at: null, rates: { ...STATIC_WALLET_RATES } };
}

export function quoteFromSnapshot(at: number, rates: WalletFxRates): WalletFxQuote {
  return { source: "coingecko", at, rates };
}

/** Day of the snapshot in America/Montevideo, always dd/mm/yyyy. */
export function formatMontevideoDay(at: number): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: MARKET_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(new Date(at));
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const year = parts.find((p) => p.type === "year")?.value ?? "";
  return `${day}/${month}/${year}`;
}

export function walletFxFresh(at: number, now: number): boolean {
  return now - at < WALLET_FX_TTL_MS && now >= at;
}

export function applyWalletRates<T extends { id: CurrencyId; illustrativePerBtc: number }>(
  currencies: readonly T[],
  rates: WalletFxRates,
): T[] {
  return currencies.map((row) => ({ ...row, illustrativePerBtc: rates[row.id] ?? row.illustrativePerBtc }));
}
