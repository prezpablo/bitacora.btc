import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { mulberry32, scoreU1Check, shuffleU1Questions, U1_CHECK_PASS } from "./u1-check.ts";

function readPack(lang: "es" | "pt" | "en") {
  return JSON.parse(readFileSync(new URL(`../content/aprender/u1-check.${lang}.json`, import.meta.url), "utf8"));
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

test("U1 check ships five real questions in es/pt/en with varied correct slots", () => {
  const es = readPack("es");
  const pt = readPack("pt");
  const en = readPack("en");
  assert.deepEqual(keysOf(pt), keysOf(es));
  assert.deepEqual(keysOf(en), keysOf(es));
  assert.equal(es.questions.length, 5);
  const correctSlots = es.questions.map((q: { options: { id: string }[]; correctId: string }) =>
    q.options.findIndex((opt) => opt.id === q.correctId),
  );
  assert.ok(new Set(correctSlots).size > 1, "correct answers are not all in the same slot");
  for (const q of es.questions) {
    assert.equal(q.options.length, 3);
    assert.ok(q.prompt.includes("¿") || q.prompt.endsWith("?"));
    assert.notEqual(q.prompt, "Marcá qué afirmaciones describen un pago directo en Bitcoin:");
  }
  const blob = JSON.stringify(es);
  assert.doesNotMatch(blob, /Pedirle a Bitácora\.btc que te lo devuelva/);
  assert.doesNotMatch(blob, /Fija el precio del día/);
});

test("U1 check shuffle changes option order and scoring uses option ids", () => {
  const questions = readPack("es").questions;
  const original = questions.map((q: { options: { id: string }[] }) => q.options.map((opt) => opt.id).join(","));
  const shuffled = shuffleU1Questions(questions, mulberry32(7));
  const after = shuffled.map((q) => q.options.map((opt) => opt.id).join(","));
  assert.notDeepEqual(after, original);
  for (const [i, question] of shuffled.entries()) {
    assert.deepEqual(
      [...question.options.map((opt) => opt.id)].sort(),
      [...questions[i].options.map((opt: { id: string }) => opt.id)].sort(),
    );
  }

  const perfect = Object.fromEntries(questions.map((q: { id: string; correctId: string }) => [q.id, q.correctId]));
  const pass = scoreU1Check(questions, perfect);
  assert.equal(pass.score, 5);
  assert.equal(pass.passed, true);
  assert.deepEqual(pass.missedSceneIds, []);

  const four = { ...perfect, [questions[0].id]: questions[0].options.find((opt: { id: string }) => opt.id !== questions[0].correctId).id };
  const stillPass = scoreU1Check(questions, four);
  assert.equal(stillPass.score, 4);
  assert.equal(stillPass.passed, true);
  assert.equal(U1_CHECK_PASS, 4);

  const threeAnswers = { ...perfect };
  threeAnswers[questions[0].id] = "b";
  threeAnswers[questions[1].id] = "a";
  const fail = scoreU1Check(questions, threeAnswers);
  assert.equal(fail.score, 3);
  assert.equal(fail.passed, false);
  assert.ok(fail.missedSceneIds.includes(questions[0].sceneId));
  assert.ok(fail.missedSceneIds.includes(questions[1].sceneId));
});

test("U1 fail heading asks to retry below 4 and stays gentle at 4", () => {
  const check = readFileSync(new URL("../components/aprender/u1-check.tsx", import.meta.url), "utf8");
  assert.match(check, /result\.score >= 4 \? "u1Almost" : "u1Retry"/);
  assert.match(check, /result\.score\} \/ 5/);
});
