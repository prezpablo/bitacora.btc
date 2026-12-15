import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { asciiDomId } from "./dom-id.ts";

test("edit consent ids are plain ASCII", () => {
  for (const raw of ["node:13424595224", "c:São Paulo", "btcmap:ã:1", "local:-34.47, -57.84"]) {
    const id = asciiDomId("privacy-patch", raw);
    assert.match(id, /^privacy-patch-[a-z0-9-]+$/);
    assert.equal(id.includes(":"), false);
    assert.ok([...id].every((ch) => ch.charCodeAt(0) < 128));
  }
  assert.equal(asciiDomId("privacy-patch", "node:13424595224"), "privacy-patch-node-13424595224");
  assert.equal(asciiDomId("privacy-patch", "São"), "privacy-patch-sao");
  assert.equal(asciiDomId("privacy-patch", ":::"), "privacy-patch-item");
});

test("the edit checkbox uses that id for the label", () => {
  const src = readFileSync(
    new URL("../components/map/map-patch-form.tsx", import.meta.url),
    "utf8",
  );
  assert.match(src, /asciiDomId\("privacy-patch", listingId\)/);
  assert.doesNotMatch(src, /privacy-patch-\$\{listingId\}/);
});
