import assert from "node:assert/strict";
import { test } from "node:test";
import { listingOnLand } from "./land-io.ts";

test("D-HOWTO-02 listingOnLand rejects ocean and accepts a coastal city", () => {
  assert.equal(listingOnLand(0, 0), false);
  assert.equal(listingOnLand(0, -30), false);
  assert.equal(listingOnLand(0, -140), false);
  assert.equal(listingOnLand(-34.9011, -56.1645), true);
  assert.equal(listingOnLand(-15.7975, -47.8919), true);
});
