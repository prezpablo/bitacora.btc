import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { buildLandIndex, isOnLand } from "./land.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const index = buildLandIndex([
  JSON.parse(readFileSync(join(ROOT, "public/data/ne-110m-countries.json"), "utf8")) as unknown,
  JSON.parse(readFileSync(join(ROOT, "public/data/ne-uy-10m.json"), "utf8")) as unknown,
]);

function land(lat: number, lon: number) {
  return isOnLand(lat, lon, index);
}

test("open ocean pins are rejected", () => {
  assert.equal(land(0, 0), false);
  assert.equal(land(0, -30), false);
  assert.equal(land(0, -140), false);
  assert.equal(land(1, 1), false);
  assert.equal(land(-35.2, -56.8), false);
  assert.equal(land(25, -90), false);
  assert.equal(land(15, -75), false);
});

test("interior Latam cities are accepted", () => {
  assert.equal(land(-15.7975, -47.8919), true); // Brasilia
  assert.equal(land(4.711, -74.0721), true); // Bogota
  assert.equal(land(19.4326, -99.1332), true); // Mexico City
  assert.equal(land(-33.4489, -70.6693), true); // Santiago
  assert.equal(land(-25.2637, -57.5759), true); // Asuncion
  assert.equal(land(-0.1807, -78.4678), true); // Quito
  assert.equal(land(-16.4897, -68.1193), true); // La Paz
  assert.equal(land(-31.4201, -64.1888), true); // Cordoba AR
});

test("coastal Latam cities and Caribbean islands are accepted", () => {
  assert.equal(land(-34.9011, -56.1645), true); // Montevideo
  assert.equal(land(-34.6037, -58.3816), true); // Buenos Aires
  assert.equal(land(-22.9068, -43.1729), true); // Rio de Janeiro
  assert.equal(land(10.391, -75.4794), true); // Cartagena
  assert.equal(land(23.1136, -82.3666), true); // La Habana
  assert.equal(land(18.4861, -69.9312), true); // Santo Domingo
  assert.equal(land(18.4655, -66.1057), true); // San Juan
  assert.equal(land(-27.5954, -48.548), true); // Florianopolis
  assert.equal(land(-54.8019, -68.303), true); // Ushuaia
  assert.equal(land(-34.4712, -57.8441), true); // Colonia
  assert.equal(land(-12.0464, -77.0428), true); // Lima
  assert.equal(land(18.0179, -76.8099), true); // Kingston
});

test("invalid coordinates are not land", () => {
  assert.equal(land(Number.NaN, -56), false);
  assert.equal(land(-34.9, Number.POSITIVE_INFINITY), false);
  assert.equal(isOnLand(-34.9, -56.16, { polys: [] }), false);
});
