import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { looksLikeRealAddress } from "./toy-keys.ts";

function keysOf(value: unknown, prefix = ""): string[] {
  if (Array.isArray(value)) return value.flatMap((item, i) => keysOf(item, `${prefix}[${i}]`));
  if (value && typeof value === "object") {
    return Object.keys(value as object)
      .sort()
      .flatMap((k) => keysOf((value as Record<string, unknown>)[k], prefix ? `${prefix}.${k}` : k));
  }
  return [prefix];
}

function readJson(name: string) {
  return JSON.parse(readFileSync(new URL(`../content/aprender/${name}`, import.meta.url), "utf8"));
}

const LAB_FILES = [
  "lab-intro.tsx",
  "lab-path.tsx",
  "piece-match-lab.tsx",
  "toy-key-lab.tsx",
  "toy-sign-demo.tsx",
  "backup-stop.tsx",
  "wallet-mind-stop.tsx",
  "order-steps.tsx",
  "choice-check.tsx",
  "wallet-sim.tsx",
];

test("laboratorio copy keeps es/pt/en key parity", () => {
  const es = keysOf(readJson("laboratorio.es.json"));
  const pt = keysOf(readJson("laboratorio.pt.json"));
  const en = keysOf(readJson("laboratorio.en.json"));
  assert.deepEqual(pt, es);
  assert.deepEqual(en, es);
  assert.equal(readJson("laboratorio.es.json").warmup.pairs.length, 8);
  assert.equal(readJson("laboratorio.es.json").intro.games.length, 5);
});

function normalizeBip39(word: string): string {
  return word.normalize("NFKD").replace(/\p{M}/gu, "").trim().toLowerCase();
}

test("toy phrases are absent from every official BIP-39 wordlist", () => {
  const dir = new URL("./bip39/", import.meta.url);
  const required = [
    "chinese_simplified.txt",
    "chinese_traditional.txt",
    "czech.txt",
    "english.txt",
    "french.txt",
    "italian.txt",
    "japanese.txt",
    "korean.txt",
    "portuguese.txt",
    "spanish.txt",
  ];
  const lists = readdirSync(dir).filter((name) => name.endsWith(".txt")).sort();
  assert.deepEqual(lists, required);
  const banned = new Set<string>();
  for (const name of required) {
    const words = readFileSync(new URL(name, dir), "utf8").split(/\s+/).filter(Boolean);
    assert.equal(words.length, 2048, name);
    for (const word of words) banned.add(normalizeBip39(word));
  }
  assert.ok(banned.size > 2048);
  for (const lang of ["es", "pt", "en"]) {
    const words = readJson(`laboratorio.${lang}.json`).stop2.phraseWords as string[];
    assert.equal(words.length, 12);
    assert.equal(new Set(words.map(normalizeBip39)).size, 12);
    for (const word of words) {
      assert.equal(banned.has(normalizeBip39(word)), false, `${lang} phrase word ${word} is in a BIP-39 list`);
    }
  }
});

test("Lightning is never described as a shared account", () => {
  const blob = [
    readFileSync(new URL("../content/aprender/modulos-nuevos-v2.es.json", import.meta.url), "utf8"),
    readFileSync(new URL("../content/aprender/modulos-nuevos-v2.pt.json", import.meta.url), "utf8"),
    readFileSync(new URL("../content/aprender/modulos-nuevos-v2.en.json", import.meta.url), "utf8"),
    readFileSync(new URL("../../docs/aprender/lightning.md", import.meta.url), "utf8"),
    readFileSync(new URL("../content/aprender/laboratorio.es.json", import.meta.url), "utf8"),
    readFileSync(new URL("../content/aprender/laboratorio.pt.json", import.meta.url), "utf8"),
    readFileSync(new URL("../content/aprender/laboratorio.en.json", import.meta.url), "utf8"),
  ].join("\n");
  assert.doesNotMatch(blob, /cuenta compartida/i);
  assert.doesNotMatch(blob, /conta compartilhada/i);
  assert.doesNotMatch(blob, /shared (tab|account)/i);
  assert.equal(readJson("laboratorio.es.json").warmup.pairs[7].piece, "Lightning");
  assert.equal(readJson("laboratorio.pt.json").warmup.pairs[7].piece, "Lightning");
  assert.equal(readJson("laboratorio.en.json").warmup.pairs[7].piece, "Lightning");
});

test("lab screens have no text inputs and show the example-data seal", () => {
  const dir = new URL("../components/aprender/", import.meta.url);
  for (const name of LAB_FILES) {
    const src = readFileSync(new URL(name, dir), "utf8");
    assert.doesNotMatch(src, /<input[^>]*type=["']text["']/);
    assert.doesNotMatch(src, /<textarea/);
    assert.doesNotMatch(src, /contentEditable/);
  }
  for (const name of ["lab-path.tsx", "piece-match-lab.tsx", "toy-key-lab.tsx", "backup-stop.tsx", "wallet-mind-stop.tsx"]) {
    const src = readFileSync(new URL(`../components/aprender/${name}`, import.meta.url), "utf8");
    assert.match(src, /LabSeal|intro\.seal|exampleBadge/);
  }
  const wallet = readFileSync(new URL("../components/aprender/wallet-sim.tsx", import.meta.url), "utf8");
  assert.match(wallet, /ExampleNotice/);
  assert.match(wallet, /CertaintyMeter/);
  const css = readFileSync(new URL("../components/aprender/aprender.css", import.meta.url), "utf8");
  assert.match(css, /\.aprender-root \.ap-btn\[aria-pressed="true"\]/);
  assert.match(css, /background: var\(--ap-primary\)/);
  assert.match(css, /\.ap-lab-seal/);
  const mind = readFileSync(new URL("../components/aprender/wallet-mind-stop.tsx", import.meta.url), "utf8");
  assert.match(mind, /CurrencySelector/);
  assert.match(mind, /FxRateNote/);
  assert.match(mind, /AmountEquiv/);
});

test("WalletSim example addresses use the ejemplo1/simulado pattern, not bc1q", () => {
  for (const lang of ["es", "pt", "en"]) {
    const sim = readJson(`modulos-nuevos-v2.${lang}.json`).modules.walletSim;
    for (const row of sim.onchainPresets) {
      assert.match(row.address, /^ejemplo1-/);
      assert.match(row.address, /simulado/);
      assert.doesNotMatch(row.address, /^bc1|^tb1|^bcrt1/);
      assert.equal(looksLikeRealAddress(row.address), false);
    }
    for (const row of sim.lightningInvoices) {
      assert.match(row.invoice, /ejemplo/);
      assert.match(row.invoice, /simulado/);
      assert.doesNotMatch(row.invoice, /^lnbc|^lntb/);
      assert.equal(looksLikeRealAddress(row.invoice), false);
    }
    assert.equal(sim.lightningInvoices[3].sats, 60000);
    assert.equal(sim.initialBalancesSats.onchain, 250000);
  }
});

test("lab source and toy output never print a real-looking address", () => {
  const files = [
    ...LAB_FILES.map((name) => new URL(`../components/aprender/${name}`, import.meta.url)),
    new URL("../components/aprender/lab-intro.tsx", import.meta.url),
    new URL("../content/aprender/laboratorio.es.json", import.meta.url),
    new URL("../content/aprender/laboratorio.pt.json", import.meta.url),
    new URL("../content/aprender/laboratorio.en.json", import.meta.url),
    new URL("../content/aprender/modulos-nuevos-v2.es.json", import.meta.url),
    new URL("../content/aprender/modulos-nuevos-v2.pt.json", import.meta.url),
    new URL("../content/aprender/modulos-nuevos-v2.en.json", import.meta.url),
    new URL("./toy-keys.ts", import.meta.url),
  ];
  const blob = files.map((file) => readFileSync(file, "utf8")).join("\n");
  const hits = blob.match(/\b(?:bc1|tb1|bcrt1)[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{8,}\b/gi) ?? [];
  assert.deepEqual(hits, []);
  assert.doesNotMatch(blob, /\blnbc[0-9]/i);
  void readdirSync;
  void join;
});
