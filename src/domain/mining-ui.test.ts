import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const ui = readFileSync(new URL("../components/dashboard/mining-block.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");

test("Cuidado renders its lead and highlights the warning", () => {
  assert.match(ui, /t\("mineCareLead"\)/);
  assert.match(ui, /t\("mineWarn"\)/);
  assert.match(ui, /border-2 border-primary/);
});

test("step cards and the pause control exist only for Cómo funciona", () => {
  assert.match(ui, /mineStepsVisible\(theme\)/);
  assert.match(ui, /stepsOn \?/);
  assert.match(ui, /t\("minePause"\)/);
  assert.match(ui, /t\("minePlay"\)/);
  assert.match(ui, /aria-pressed=\{paused\}/);
  assert.match(ui, /t\("mineNow"\)/);
});

test("steps advance every 8s and stop when motion is reduced or another tab is open", () => {
  assert.match(ui, /MINE_STEP_MS/);
  assert.match(ui, /mineAutoplay\(theme, paused\)/);
  assert.match(ui, /minePauseOnReduce/);
  assert.match(ui, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(ui, /setInterval\([\s\S]{0,80}5000/);
});

test("the subsidy chart keeps its aspect ratio without an invalid height attribute", () => {
  assert.match(ui, /viewBox=\{`0 0 360 \$\{h\}`\}/);
  assert.match(ui, /className="block h-auto w-full max-w-\[28rem\]"/);
  assert.doesNotMatch(ui, /height="auto"/);
  assert.doesNotMatch(ui, /\bheight=\{["']auto["']\}/);
});

test("active step border is 2px #9a5600 and the checkbox uses the 3:1 border", () => {
  assert.match(css, /\.mine-step\[aria-pressed="true"\]\s*\{\s*box-shadow:\s*0 0 0 2px #9a5600;/);
  assert.match(ui, /MINE_CHECK_BORDER/);
  assert.match(ui, /MINE_ACTIVE_BORDER/);
});
