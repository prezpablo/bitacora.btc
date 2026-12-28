import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

function readJson(name: string) {
  return JSON.parse(readFileSync(new URL(`../content/aprender/${name}`, import.meta.url), "utf8"));
}

function keysOf(value: unknown, prefix = ""): string[] {
  if (Array.isArray(value)) return value.flatMap((item, i) => keysOf(item, `${prefix}[${i}]`));
  if (value && typeof value === "object") {
    return Object.keys(value as object)
      .sort()
      .flatMap((k) => keysOf((value as Record<string, unknown>)[k], prefix ? `${prefix}.${k}` : k));
  }
  return [prefix];
}

test("units U0-U3 keep es/pt/en key parity", () => {
  const es = keysOf(readJson("units-u0-u3.es.json"));
  const pt = keysOf(readJson("units-u0-u3.pt.json"));
  const en = keysOf(readJson("units-u0-u3.en.json"));
  assert.deepEqual(pt, es);
  assert.deepEqual(en, es);
  const pack = readJson("units-u0-u3.es.json");
  assert.equal(pack.u0.questions.length, 6);
  assert.equal(pack.units.flatMap((u: { scenes: unknown[] }) => u.scenes).length, 12);
  const blob = JSON.stringify(pack);
  assert.doesNotMatch(blob, /"xp"|"streak"|"racha"/);
  assert.match(blob, /Latinoamérica/);
  assert.doesNotMatch(blob, /BTC Map oficial|es BTC Map/);
});

test("album cards 1-16 keep trilingual copy, alts and image mapping", () => {
  const album = readJson("album-cards-01-16.json");
  assert.equal(album.cards.length, 16);
  assert.equal(album.cards[0].image, "/repaso/v/02.jpg");
  for (const card of album.cards) {
    for (const lang of ["es", "pt", "en"]) {
      assert.ok(card.copy[lang].title);
      assert.ok(card.copy[lang].phrase);
      assert.equal(card.copy[lang].why.length, 2);
      assert.equal(card.copy[lang].question.options.length, 3);
      assert.ok(card.alt[lang]);
    }
  }
});

test("MythsDeck ships five LATAM myths in es/pt/en", () => {
  const es = readJson("myths-deck.es.json");
  const pt = readJson("myths-deck.pt.json");
  const en = readJson("myths-deck.en.json");
  assert.equal(es.mythsDeck.items.length, 5);
  assert.deepEqual(keysOf(pt), keysOf(es));
  assert.deepEqual(keysOf(en), keysOf(es));
  assert.equal(es.mythsDeck.items[2].verdict, "depende");
});

test("legal cookies table lists bitacora-aprender-v1 in es pt en", () => {
  const legal = readFileSync(new URL("./legal-eu.ts", import.meta.url), "utf8");
  assert.match(legal, /\["bitacora-aprender-v1", "localStorage", "Progreso de Aprender y del álbum/);
  assert.match(legal, /\["bitacora-aprender-v1", "localStorage", "Learn progress and album state/);
  assert.match(legal, /\["bitacora-aprender-v1", "localStorage", "Progresso de Aprender e do álbum/);
});
