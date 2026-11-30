import type { TrendItem } from "./entities";

/** CoinGecko trending mixes altcoins. Bitcoin hoy only shows BTC. */
export function onlyBtcTrends(rows: readonly TrendItem[]): TrendItem[] {
  return rows.filter((row) => {
    const id = row.id.toLowerCase();
    const symbol = row.symbol.toUpperCase();
    return id === "bitcoin" || symbol === "BTC" || symbol === "XBT";
  });
}

function isFeedAd(sentence: string): boolean {
  const s = sentence.toLowerCase();
  if (s.includes("the catalyst")) return true;
  if (/lea la historia completa|comprenda las historias|qu[eé] mirar a continuaci[oó]n|apareci[oó] por primera vez|this (story|article) (first )?appeared|read the full story/.test(s)) {
    return true;
  }
  if (/\b(newsletter|boletín|boletin|boletim)\b/.test(s) && /\b(reciba|recibe|receba|subscribe|assine|suscr[ií]b|sign up|reg[ií]strese|cadastre)\b/.test(s)) {
    return true;
  }
  return /^(reciba|suscríbase|suscribase|regístrese|registrese)\b/i.test(sentence.trim());
}

/** Quita avisos de boletín que se cuelan en el resumen, incluido el tono de usted. */
export function stripFeedAds(raw: string): string {
  const text = raw.replace(/\s+/g, " ").trim();
  if (!text) return "";
  const parts = text.split(/(?<=[.!?])\s+/);
  return parts.filter((sentence) => sentence && !isFeedAd(sentence)).join(" ").trim();
}
