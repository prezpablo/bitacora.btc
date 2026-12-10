import assert from "node:assert/strict";
import { test } from "node:test";
import { LATAM_OPEN_VIEW } from "./geo-frame.ts";

test("la vista inicial del mapa cae en tierra de LatAm, no en el Atlántico", () => {
  assert.ok(LATAM_OPEN_VIEW.lat < 0 && LATAM_OPEN_VIEW.lat > -35);
  assert.ok(LATAM_OPEN_VIEW.lon < -45 && LATAM_OPEN_VIEW.lon > -75);
  assert.ok(LATAM_OPEN_VIEW.zoom > 2);
  assert.notEqual(LATAM_OPEN_VIEW.lat, 20);
  assert.notEqual(LATAM_OPEN_VIEW.lon, -40);
});
