import assert from "node:assert/strict";
import { test } from "node:test";
import {
  albumFilename,
  fitCanvasSize,
  hash16Of,
  isoWithMsAndTz,
  nicknameIssue,
  nicknameOk,
} from "./album21.ts";

test("album filenames use bitacora21-{nn}-{hash16}.{ext}", () => {
  assert.equal(albumFilename(1, "abcdef0123456789ffff", "jpg"), "bitacora21-01-abcdef0123456789.jpg");
  assert.equal(albumFilename(16, "ABCDEF0123456789", "png"), "bitacora21-16-abcdef0123456789.png");
  assert.equal(hash16Of("0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"), "0123456789abcdef");
});

test("generatedAt is ISO with milliseconds and timezone", () => {
  const stamp = isoWithMsAndTz(new Date("2026-12-28T15:04:05.006Z"));
  assert.match(stamp, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}[+-]\d{2}:\d{2}$/);
});

test("nickname stays within 24 characters and 3 words", () => {
  assert.equal(nicknameOk("faro sur"), true);
  assert.equal(nicknameIssue(""), "empty");
  assert.equal(nicknameIssue("a".repeat(25)), "long");
  assert.equal(nicknameIssue("uno dos tres cuatro"), "words");
});

test("canvas downsample never keeps a full-res edge above the cap", () => {
  assert.deepEqual(fitCanvasSize(1008, 1792, 720), { w: 405, h: 720 });
  assert.deepEqual(fitCanvasSize(400, 300, 720), { w: 400, h: 300 });
});
