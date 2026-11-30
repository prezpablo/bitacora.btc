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
  if (/lea la historia completa|comprenda las historias|qu[eé] mirar a continuaci[oó]n|apareci[oó] por primera vez|apareceu primeiro|appeared first on|first appeared on|this (story|article) (first )?appeared|read the full story/.test(s)) {
    return true;
  }
  if (/^(esta publicaci[oó]n|esta publica[cç][aã]o|this post)\b/.test(sentence.trim()) && /bitcoin magazine|revista bitcoin|escrito por|written by/.test(s)) {
    return true;
  }
  if (/\b(newsletter|boletín|boletin|boletim)\b/.test(s) && /\b(reciba|recibe|receba|subscribe|assine|suscr[ií]b|sign up|reg[ií]strese|cadastre)\b/.test(s)) {
    return true;
  }
  return /^(reciba|suscríbase|suscribase|regístrese|registrese)\b/i.test(sentence.trim());
}

/** ▶Revista Bitcoin Bitcoin: … es la etiqueta del feed, no el titular. */
export function stripFeedPrefix(raw: string): string {
  const text = raw.replace(/^\s*▶\s*/, "");
  const peeled = text.replace(/^(?:(?:revista bitcoin|bitcoin magazine)\s+)+/i, "");
  if (peeled === text) return text;
  return peeled.replace(/^bitcoin:\s*/i, "");
}

const BOILERPLATE_START = /Esta publicaci[oó]n\b|Esta publica[cç][aã]o\b|This post\b/i;

/** Quita avisos de boletín y el pie de Bitcoin Magazine, sin cortar la noticia. */
export function stripFeedAds(raw: string): string {
  let text = stripFeedPrefix(raw).replace(/\s+/g, " ").trim();
  const cut = text.search(new RegExp(`\\s+(?=${BOILERPLATE_START.source})`, "i"));
  if (cut > 0) text = text.slice(0, cut).trim();
  if (!text) return "";
  const parts = text.split(/(?<=[.!?])\s+/);
  const kept: string[] = [];
  for (const sentence of parts) {
    if (!sentence || isFeedAd(sentence)) continue;
    if (BOILERPLATE_START.test(sentence)) break;
    kept.push(sentence);
  }
  return kept.join(" ").trim();
}
