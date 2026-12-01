import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { onlyBtcTrends, stripFeedAds } from "./pulse-copy.ts";
import type { TrendItem } from "./entities.ts";

const row = (symbol: string, id = symbol.toLowerCase()): TrendItem => ({
  id,
  name: symbol,
  symbol,
  rank: 2,
  change24h: 1,
});

test("trends keep only bitcoin", () => {
  const kept = onlyBtcTrends([row("PEPE"), row("BTC", "bitcoin"), row("DOGE"), row("XBT", "xbt")]);
  assert.deepEqual(kept.map((item) => item.symbol), ["BTC", "XBT"]);
});

test("feed ads and usted calls to action leave the summary", () => {
  assert.equal(
    stripFeedAds("El precio sube hoy. Reciba The Catalyst, un boletín semanal."),
    "El precio sube hoy.",
  );
  assert.equal(stripFeedAds("Get The Catalyst newsletter in your inbox."), "");
  assert.equal(stripFeedAds("Assine a newsletter The Catalyst agora."), "");
  assert.equal(stripFeedAds("Suscríbase a nuestro boletín para más notas."), "");
  assert.equal(
    stripFeedAds("El margen cayó. Lea la historia completa en Cryptoslate. Comprenda las historias importantes y qué mirar a continuación."),
    "El margen cayó.",
  );
  assert.equal(stripFeedAds("Bitcoin sube tras el dato de empleo."), "Bitcoin sube tras el dato de empleo.");
  assert.equal(
    stripFeedAds("▶Revista Bitcoin Bitcoin: ¿Rally de Papá Noel o carbón para Navidad?"),
    "¿Rally de Papá Noel o carbón para Navidad?",
  );
  assert.equal(
    stripFeedAds("Las ballenas acumulan BTC. Esta publicación Las ballenas apareció por primera vez en la revista Bitcoin y está escrito por Ada."),
    "Las ballenas acumulan BTC.",
  );
  assert.equal(
    stripFeedAds("Whales keep buying. This post Whales keep buying appeared first on Bitcoin Magazine and is written by Ada."),
    "Whales keep buying.",
  );
  assert.equal(
    stripFeedAds("Baleias continuam comprando. Esta publicação Baleias apareceu primeiro na Bitcoin Magazine e foi escrito por Ada."),
    "Baleias continuam comprando.",
  );
  assert.equal(
    stripFeedAds("¿Santa traerá un repunte de Bitcoin este año? Esta publicación Bitcoin: ¿Rally de Papá Noel? apareció por primera vez en la revista Bitcoin y está escrito por Patrick Green."),
    "¿Santa traerá un repunte de Bitcoin este año?",
  );
});

function contrast(ink: string, paper: string) {
  const lin = (channel: number) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const L = (hex: string) => {
    const r = Number.parseInt(hex.slice(1, 3), 16);
    const g = Number.parseInt(hex.slice(3, 5), 16);
    const b = Number.parseInt(hex.slice(5, 7), 16);
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  };
  const a = L(ink);
  const b = L(paper);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

test("Destacada green and quiz borders clear the contrast floors", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  const kicker = css.match(/\.text-pulse-kicker\s*\{[^}]*color:\s*(#[0-9a-fA-F]{6})/)?.[1];
  assert.ok(kicker);
  assert.ok(contrast(kicker, "#f6f6f6") >= 4.5, String(contrast(kicker, "#f6f6f6")));
  assert.ok(contrast(kicker, "#ffffff") >= 4.5);
  const quiz = readFileSync(new URL("../components/dashboard/learn-quiz.tsx", import.meta.url), "utf8");
  assert.match(quiz, /aria-live="polite"/);
  assert.match(quiz, /✓/);
  assert.match(quiz, /✗/);
  assert.match(quiz, /border-\[#5c6370\]/);
  assert.match(quiz, /border-\[#9a5600\]/);
  assert.ok(contrast("#5c6370", "#ffffff") >= 3);
  assert.ok(contrast("#9a5600", "#ffffff") >= 3);
  assert.ok(contrast("#e6e6e6", "#ffffff") < 3);
  assert.ok(contrast("#0ecb81", "#f6f6f6") < 4.5);
});
