import assert from "node:assert/strict";
import { test } from "node:test";
import { MILESTONES } from "./milestones.ts";

const URLS = [
  "https://bitcoin.org/bitcoin.pdf",
  "https://mempool.space/block/000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f",
  "https://mempool.space/tx/f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16",
  "https://bitcointalk.org/",
  "https://pizzadao.org/",
  "https://bitcointalk.org/index.php?topic=1631.0",
  "https://bitcoinfoundation.org/",
  "https://mempool.space/block/210000",
  "https://www.labitconf.com/",
  "https://mempool.space/block/420000",
  "https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki",
  "https://lightning.network/",
  "https://www.bitcoinbeach.com/",
  "https://mempool.space/block/630000",
  "https://b.tc/conference",
  "https://www.reuters.com/world/americas/el-salvador-become-first-country-adopt-bitcoin-legal-tender-2021-06-09/",
  "https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki",
  "https://adoptingbitcoin.org/",
  "https://planb.lugano.ch/",
  "https://satsconf.com.br/",
  "https://www.sec.gov/newsroom/speeches-statements/gensler-statement-spot-bitcoin-011023",
  "https://mempool.space/block/840000",
];

test("milestones keep the same links, in order, in es pt and en", () => {
  for (const lang of ["es", "en", "pt"] as const) {
    assert.equal(MILESTONES[lang].length, URLS.length, lang);
    assert.deepEqual(MILESTONES[lang].map((row) => row.url), URLS, lang);
  }
});

test("Taproot sits before Adopting Bitcoin", () => {
  for (const lang of ["es", "en", "pt"] as const) {
    const titles = MILESTONES[lang].map((row) => row.title);
    assert.ok(titles.indexOf("Taproot") < titles.indexOf("Adopting Bitcoin"), lang);
    assert.match(MILESTONES[lang][titles.indexOf("Taproot")]!.date, /14/);
    assert.match(MILESTONES[lang][titles.indexOf("Adopting Bitcoin")]!.date, /16/);
  }
});

test("corrected facts and plain words, without the button sentence", () => {
  const blob = (lang: "es" | "en" | "pt") => MILESTONES[lang].map((row) => `${row.date}\n${row.title}\n${row.body}\n${row.meaning}`).join("\n");
  const es = blob("es");
  const en = blob("en");
  const pt = blob("pt");
  assert.match(es, /Desde 2025, aceptar bitcoin es voluntario/);
  assert.match(en, /Since 2025, accepting bitcoin is voluntary/);
  assert.match(pt, /Desde 2025, aceitar bitcoin é voluntário/);
  assert.match(es, /Lo organiza Galoy/);
  assert.match(en, /Galoy organizes it/);
  assert.match(pt, /Quem organiza é a Galoy/);
  assert.doesNotMatch(`${es}\n${en}\n${pt}`, /La Crypta/);
  assert.match(es, /abre el foro en bitcoin\.org/);
  assert.match(es, /En 2011 el foro se muda a bitcointalk\.org/);
  assert.match(en, /opens the forum on bitcoin\.org/);
  assert.match(en, /In 2011 the forum moves to bitcointalk\.org/);
  assert.match(pt, /abre o fórum em bitcoin\.org/);
  assert.match(pt, /Em 2011 o fórum muda para bitcointalk\.org/);
  assert.doesNotMatch(es, /HODL|no-KYC|No-KYC/);
  assert.match(es, /3 de marzo de 2022/);
  assert.match(en, /3 March 2022/);
  assert.match(pt, /3 de março de 2022/);
  assert.doesNotMatch(`${es}\n${en}\n${pt}`, /oct 2022|Oct 2022|out 2022|Estado fallido|distressed state|Estado em crise|Estado en crisis/);
  assert.doesNotMatch(es, /El botón abre/);
  assert.doesNotMatch(en, /The button opens/);
  assert.doesNotMatch(pt, /O botão abre/);
  assert.match(es, /El coinbase es la primera transacción del bloque/);
  assert.match(es, /se llama subsidy/);
  assert.match(es, /soft fork: una mejora que no parte la red/);
  assert.match(en, /soft fork, an upgrade that does not split the network/);
  assert.match(pt, /soft fork, uma melhoria que não parte a rede/);
  assert.doesNotMatch(es, /\busted\b/i);
});
