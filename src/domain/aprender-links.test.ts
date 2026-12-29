import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
const TECH_DOCS_INDEX = "https://github.com/prezpablo/bitacora.btc/tree/main/docs/aprender";

function isHttpsUrl(url: string) {
  return url.startsWith("https://");
}

function allDeepDiveUrls() {
  const pack = JSON.parse(readFileSync(new URL("../content/aprender/para-profundizar.json", import.meta.url), "utf8"));
  const urls = new Set<string>([TECH_DOCS_INDEX, pack.repoBase]);
  for (const row of pack.modules) {
    urls.add(`${pack.repoBase}${row.doc}`);
    for (const link of row.links) {
      urls.add(link.url.es);
      urls.add(link.url.pt);
      urls.add(link.url.en);
    }
  }
  return [...urls];
}

const VERIFIED = new Set([
  "https://bitcoin.org/es/como-funciona",
  "https://bitcoin.org/pt_BR/como-funciona",
  "https://bitcoin.org/bitcoin.pdf",
  "https://bitcoin.org/es/vocabulario",
  "https://developer.bitcoin.org/devguide/transactions.html",
  "https://bitcoinops.org/en/topics/coin-selection/",
  "https://bitcoinops.org/en/topics/fee-estimation/",
  "https://github.com/lightning/bolts/blob/master/00-introduction.md",
  "https://bitcoinops.org/en/topics/htlc/",
  "https://github.com/lightning/bolts/blob/master/02-peer-protocol.md",
  "https://github.com/lightning/bolts/blob/master/11-payment-encoding.md",
  "https://bitcoinops.org/en/topics/quantum-resistance/",
  "https://bitcoin.org/es/faq",
  "https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki",
  "https://bitcoinops.org/en/topics/output-linking/",
  "https://bitcoin.org/en/secure-your-wallet",
  "https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki",
  "https://developer.bitcoin.org/devguide/wallets.html",
]);

test("Aprender deep-dive and repo links are https-only and stay on the verified list", () => {
  const urls = allDeepDiveUrls();
  assert.ok(urls.includes(TECH_DOCS_INDEX));
  for (const url of urls) {
    assert.equal(isHttpsUrl(url), true, url);
    assert.doesNotMatch(url, /^http:\/\//);
    if (url.startsWith("https://github.com/prezpablo/bitacora.btc/")) {
      assert.match(url, /\/docs\/aprender/);
      continue;
    }
    assert.equal(VERIFIED.has(url), true, url);
  }
});

test("notebook technical-texts link is https and marked noopener", () => {
  const notebook = readFileSync(new URL("../components/aprender/field-notebook.tsx", import.meta.url), "utf8");
  const dive = readFileSync(new URL("../components/aprender/deep-dive.tsx", import.meta.url), "utf8");
  assert.match(notebook, /TECH_DOCS_INDEX/);
  assert.match(notebook, /rel="noopener noreferrer"/);
  assert.match(notebook, /target="_blank"/);
  assert.match(notebook, /className="sr-only"> \{tCopy\(lang, "opensNewTab"\)\}/);
  assert.match(dive, /rel="noopener noreferrer"/);
  assert.match(dive, /target="_blank"/);
  assert.equal((dive.match(/className="sr-only"> \{tCopy\(lang, "opensNewTab"\)\}/g) ?? []).length, 2);
  assert.doesNotMatch(dive, /opensNewTab"\)\}<\/p>/);
  assert.equal(TECH_DOCS_INDEX, "https://github.com/prezpablo/bitacora.btc/tree/main/docs/aprender");
});

test("docs/aprender ships the six topic files and the index", () => {
  for (const name of [
    "README.md",
    "bitcoin-por-dentro.md",
    "onchain-utxo-y-comisiones.md",
    "lightning.md",
    "computacion-cuantica.md",
    "mitos-y-verdades.md",
    "autocustodia-y-seguridad.md",
  ]) {
    const text = readFileSync(new URL(`../../docs/aprender/${name}`, import.meta.url), "utf8");
    assert.ok(text.length > 40, name);
    const quotes = [...text.matchAll(/[«"]([^»"]{80,})[»"]/g)];
    assert.equal(quotes.length, 0, `${name} has a long quoted passage`);
  }
});
