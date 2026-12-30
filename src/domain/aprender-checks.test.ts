import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  choiceMatches,
  decisionMatches,
  optionMatches,
  orderMatches,
  shuffleStable,
} from "./aprender-checks.ts";
import { scoreU1Check } from "./u1-check.ts";
import { toySignature, toySignatureMatches } from "./toy-keys.ts";

test("each check scores one correct answer and one wrong answer", () => {
  assert.equal(choiceMatches(1, 1), true);
  assert.equal(choiceMatches(0, 1), false);
  assert.equal(optionMatches("b", "b"), true);
  assert.equal(optionMatches("a", "b"), false);
  assert.equal(orderMatches(["a", "b"], ["a", "b"]), true);
  assert.equal(orderMatches(["b", "a"], ["a", "b"]), false);
  assert.equal(
    decisionMatches(["a", "c"], [
      { id: "a", isTarget: true },
      { id: "b", isTarget: false },
      { id: "c", isTarget: true },
    ]),
    true,
  );
  assert.equal(
    decisionMatches(["b"], [
      { id: "a", isTarget: true },
      { id: "b", isTarget: false },
    ]),
    false,
  );
  const questions = [
    { id: "q1", sceneId: "s", prompt: "?", correctId: "a", options: [{ id: "a", text: "A" }] },
  ];
  assert.equal(scoreU1Check(questions, { q1: "a" }).score, 1);
  assert.equal(scoreU1Check(questions, { q1: "b" }).score, 0);
  assert.equal(toySignatureMatches(toySignature("K5", "A"), "K5", "A"), true);
  assert.equal(toySignatureMatches(toySignature("K5", "A"), "K5", "B"), false);
  assert.equal(choiceMatches(0, 0), true);
  assert.equal(choiceMatches(2, 0), false);
});

test("stable shuffle can move the first option and stays deterministic", () => {
  const items = ["correct", "b", "c"];
  const once = shuffleStable(items, "u0-q1");
  const twice = shuffleStable(items, "u0-q1");
  assert.deepEqual(once, twice);
  assert.deepEqual([...once].sort(), [...items].sort());
  const moved = ["q1", "q2", "q3", "q4", "q5", "ws-q1", "stop2-check"].some(
    (seed) => shuffleStable(items, seed)[0] !== "correct",
  );
  assert.equal(moved, true);
});

test("every Verificar surface reveals the correct option with aria-live", () => {
  const files = [
    "curiosity-doors.tsx",
    "decision-scene.tsx",
    "workbench-sim.tsx",
    "u1-check.tsx",
    "myths-deck.tsx",
    "lab-choice.tsx",
    "wallet-sim.tsx",
    "choice-check.tsx",
    "order-steps.tsx",
    "check-reveal.tsx",
    "piece-match-lab.tsx",
    "toy-sign-demo.tsx",
  ];
  for (const name of files) {
    const src = readFileSync(new URL(`../components/aprender/${name}`, import.meta.url), "utf8");
    assert.match(src, /aria-live="polite"|CheckReveal/, name);
    assert.match(src, /✓|correctOption|matched|CheckReveal/, name);
  }
  const doors = readFileSync(new URL("../components/aprender/curiosity-doors.tsx", import.meta.url), "utf8");
  assert.match(doors, /choiceMatches/);
  assert.match(doors, /correctOption/);
  const wallet = readFileSync(new URL("../components/aprender/wallet-sim.tsx", import.meta.url), "utf8");
  assert.match(wallet, /correctOption/);
  assert.match(wallet, /shuffleStable/);
});
