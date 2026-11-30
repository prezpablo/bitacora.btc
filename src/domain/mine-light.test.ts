import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MINE_ACTIVE_BORDER,
  MINE_ACTIVE_SURFACE,
  MINE_CHECK_BORDER,
  MINE_CHECK_SURFACE,
  MINE_STEP_MS,
  SUBSIDY_ERAS,
  contrastRatio,
  formatMineBtc,
  formatMineHeight,
  mineAutoplay,
  mineLightTone,
  minePauseOnReduce,
  mineStepsVisible,
} from "./mine-light.ts";

test("mine light example stays a phrase, not a quote", () => {
  assert.equal(mineLightTone(4), "room");
  assert.equal(mineLightTone(6), "room");
  assert.equal(mineLightTone(9), "thin");
  assert.equal(mineLightTone(12), "eats");
  assert.equal(mineLightTone(12.4), "eats");
});

test("steps show only while Cómo funciona is open", () => {
  assert.equal(mineStepsVisible("how"), true);
  assert.equal(mineStepsVisible("power"), false);
  assert.equal(mineStepsVisible("care"), false);
});

test("autoplay waits 8s, pauses, and stays off the other tabs", () => {
  assert.equal(MINE_STEP_MS, 8000);
  assert.equal(mineAutoplay("how", false), true);
  assert.equal(mineAutoplay("how", true), false);
  assert.equal(mineAutoplay("power", false), false);
  assert.equal(mineAutoplay("care", false), false);
});

test("reduced motion starts paused, so nothing advances alone", () => {
  assert.equal(minePauseOnReduce(true), true);
  assert.equal(minePauseOnReduce(false), false);
  assert.equal(mineAutoplay("how", minePauseOnReduce(true)), false);
});

test("active step border and checkbox border clear 3:1 on white", () => {
  const step = contrastRatio(MINE_ACTIVE_BORDER, MINE_ACTIVE_SURFACE);
  const box = contrastRatio(MINE_CHECK_BORDER, MINE_CHECK_SURFACE);
  assert.ok(step >= 3, `step border ${step.toFixed(2)}`);
  assert.ok(box >= 3, `checkbox border ${box.toFixed(2)}`);
  assert.equal(MINE_ACTIVE_BORDER, "#9a5600");
  assert.equal(step.toFixed(2), "5.67");
  assert.equal(box.toFixed(2), "6.05");
});

test("subsidy chart lists the six eras and keeps the heavy numbers there", () => {
  assert.deepEqual(
    SUBSIDY_ERAS.map((era) => era.btc),
    [50, 25, 12.5, 6.25, 3.125, 1.5625],
  );
  assert.deepEqual(
    SUBSIDY_ERAS.map((era) => era.height),
    [0, 210_000, 420_000, 630_000, 840_000, 1_050_000],
  );
  assert.equal(SUBSIDY_ERAS.find((era) => era.mark === "now")?.btc, 3.125);
  assert.equal(SUBSIDY_ERAS.find((era) => era.mark === "next")?.year, "~2028");
  assert.equal(formatMineBtc(3.125, "es"), "3,125");
  assert.equal(formatMineBtc(3.125, "pt"), "3,125");
  assert.equal(formatMineBtc(1.5625, "en"), "1.5625");
  assert.equal(formatMineHeight(1_050_000, "es"), "1.050.000");
  assert.equal(formatMineHeight(840_000, "en"), "840,000");
  assert.equal(formatMineHeight(0, "pt"), "0");
});
