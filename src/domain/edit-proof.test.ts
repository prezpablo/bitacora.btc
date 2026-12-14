import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseMapCsv, socialsFromCsv, socialsToCsv } from "./map-csv.ts";
import { proofOnDeclaredMedium } from "./verify.ts";
import { editProofCanStart, editProofGate, editProofList, linksBeforeEdit } from "./edit-proof.ts";

const EXISTING = [
  { key: "web" as const, label: "web", url: "https://bitcoindominicana.com/" },
  { key: "x" as const, label: "x", url: "https://x.com/btcdominicana" },
  { key: "instagram" as const, label: "instagram", url: "https://instagram.com/bitcoindominicana/" },
  { key: "telegram" as const, label: "telegram", url: "https://t.me/bitcoindominicana" },
];

const ADDED = { key: "nostr" as const, label: "nostr", url: "https://njump.me/npub1newedit" };

test("proof on an existing linked network passes and a network added in the same edit fails", () => {
  assert.equal(editProofGate("https://x.com/btcdominicana/status/1", EXISTING), "ok");
  assert.equal(editProofGate("https://www.instagram.com/p/AbC123/", EXISTING), "ok");
  assert.equal(editProofGate("https://bitcoindominicana.com/post", EXISTING), "ok");
  assert.equal(editProofGate("https://njump.me/npub1newedit", EXISTING), "medium");
  assert.equal(editProofGate("https://facebook.com/btcdominicana/posts/1", EXISTING), "medium");

  const proposed = [...EXISTING, ADDED];
  assert.equal(proofOnDeclaredMedium("https://njump.me/npub1newedit", proposed), true);
  const prior = linksBeforeEdit({ row: { socials: socialsToCsv(EXISTING) } });
  assert.equal(editProofGate("https://x.com/btcdominicana/status/1", prior, proposed), "ok");
  assert.equal(editProofGate("https://njump.me/npub1newedit", prior, proposed), "medium");
  assert.match(editProofList(prior), /bitcoindominicana\.com/);
  assert.match(editProofList(prior), /X/);
  assert.doesNotMatch(editProofList(prior), /Nostr/);
});

test("a BTC Map community with no server row is proved from the links it already has", () => {
  const text = readFileSync(new URL("../../public/overlay/communities.csv", import.meta.url), "utf8");
  const profile = parseMapCsv(text).find((r) => r.id === "btcmap:bitcoin-dominicana");
  assert.ok(profile);
  const prior = linksBeforeEdit({ row: null, profile });
  assert.deepEqual(
    prior.map((l) => l.url),
    EXISTING.map((l) => l.url),
  );
  assert.equal(editProofGate("https://x.com/btcdominicana/status/9", prior), "ok");
  assert.equal(editProofGate("https://t.me/bitcoindominicana/1", prior), "ok");
  assert.equal(editProofGate("https://njump.me/npub1newedit", prior, [ADDED]), "medium");
  assert.equal(editProofCanStart(prior), true);

  const catalogOnly = linksBeforeEdit({
    row: null,
    profile: null,
    catalog: [{ key: "telegram", url: "https://t.me/CordobaBTC" }],
  });
  assert.equal(editProofGate("https://t.me/CordobaBTC/12", catalogOnly), "ok");
  assert.equal(editProofGate("https://x.com/cordoba/status/1", catalogOnly), "medium");
});

test("the community edit bug was an empty declared list, so every proof URL failed", () => {
  const omitted = socialsFromCsv("");
  assert.equal(proofOnDeclaredMedium("https://x.com/btcdominicana/status/1", omitted), false);
  assert.equal(proofOnDeclaredMedium("https://bitcoindominicana.com/", omitted), false);

  const text = readFileSync(new URL("../../public/overlay/communities.csv", import.meta.url), "utf8");
  const profile = parseMapCsv(text).find((r) => r.id === "btcmap:bitcoin-dominicana");
  const prior = linksBeforeEdit({ row: null, profile });
  const saved = socialsToCsv([...EXISTING, ADDED]);
  assert.match(saved, /x:https:\/\/x\.com\/btcdominicana/);
  assert.match(saved, /njump\.me\/npub1newedit/);
  assert.equal(editProofGate("https://x.com/btcdominicana/status/1", prior), "ok");
  assert.equal(editProofGate("https://njump.me/npub1newedit", prior), "medium");
});

test("a listing with no linked network or website cannot be proved from the form", () => {
  assert.equal(editProofCanStart([]), false);
  assert.equal(editProofGate("https://x.com/a/status/1", []), "nolinks");
  assert.equal(editProofList([]), "");
  const emptyRow = linksBeforeEdit({
    row: { socials: "" },
    catalog: [{ key: "x", url: "https://x.com/old" }],
  });
  assert.equal(emptyRow.length, 0);
  assert.equal(editProofGate("https://x.com/old/status/1", emptyRow), "nolinks");
  const nowhere = linksBeforeEdit({ row: null, profile: null, catalog: [], merchant: [] });
  assert.equal(editProofCanStart(nowhere), false);
});
