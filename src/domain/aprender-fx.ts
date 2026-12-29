import type { AppLang } from "@/lib/locale";

export const SATS_PER_BTC = 100_000_000;
export const BTC_DECIMALS = 8;

export const CURRENCY_IDS = ["USD", "UYU", "ARS", "BRL", "MXN", "CLP", "COP"] as const;
export type CurrencyId = (typeof CURRENCY_IDS)[number];

export type FxCurrency = {
  id: CurrencyId;
  code: string;
  symbol: string;
  illustrativePerBtc: number;
  label: string;
};

export function localeTag(lang: AppLang): string {
  if (lang === "pt") return "pt-BR";
  if (lang === "en") return "en-US";
  return "es-UY";
}

export function isCurrencyId(value: string): value is CurrencyId {
  return (CURRENCY_IDS as readonly string[]).includes(value);
}

export function satsToBtc(sats: number): number {
  return sats / SATS_PER_BTC;
}

/** Illustrative local amount from round example rates. Never a live quote. */
export function satsToLocal(sats: number, illustrativePerBtc: number): number {
  return (sats * illustrativePerBtc) / SATS_PER_BTC;
}

export function formatSats(sats: number, lang: AppLang): string {
  return new Intl.NumberFormat(localeTag(lang), { maximumFractionDigits: 0 }).format(sats);
}

export function formatBtc(sats: number, lang: AppLang): string {
  return new Intl.NumberFormat(localeTag(lang), {
    minimumFractionDigits: BTC_DECIMALS,
    maximumFractionDigits: BTC_DECIMALS,
  }).format(satsToBtc(sats));
}

function localFractionDigits(amount: number): number {
  if (!Number.isFinite(amount) || Number.isInteger(amount)) return 0;
  const trimmed = amount.toFixed(8).replace(/0+$/, "");
  const dot = trimmed.indexOf(".");
  if (dot < 0) return 0;
  return Math.min(8, trimmed.length - dot - 1);
}

export function formatLocal(sats: number, currency: FxCurrency, lang: AppLang): string {
  const amount = satsToLocal(sats, currency.illustrativePerBtc);
  const digits = localFractionDigits(amount);
  return new Intl.NumberFormat(localeTag(lang), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
}

export function formatEquivalent(
  sats: number,
  currency: FxCurrency,
  lang: AppLang,
): { sats: string; btc: string; local: string; line: string } {
  const satsText = formatSats(sats, lang);
  const btc = formatBtc(sats, lang);
  const local = formatLocal(sats, currency, lang);
  return {
    sats: satsText,
    btc,
    local,
    line: `${satsText} sats · ${btc} ₿ · ≈ ${currency.symbol} ${local}`,
  };
}

export function currencyById(currencies: readonly FxCurrency[], id: CurrencyId): FxCurrency {
  return currencies.find((row) => row.id === id) ?? currencies[0]!;
}
