import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { emptyProgress, markLecturaRead, parseProgress } from "./aprender-progress.ts";
import { neighborPlaces } from "./aprender-nav.ts";

test("old progress without lecturas still parses", () => {
  const parsed = parseProgress(emptyProgress());
  assert.ok(parsed);
  assert.equal(parsed?.lecturas, undefined);
});

test("marcar como leída stays on the progress object", () => {
  const next = markLecturaRead(emptyProgress(), "historia", "2026-12-30T12:00:00.000Z");
  assert.equal(next.lecturas?.historia?.read, true);
  assert.equal(next.lecturas?.historia?.readAt, "2026-12-30T12:00:00.000Z");
});

test("laboratorio hub titles come from the stop pages", () => {
  const pack = JSON.parse(readFileSync(new URL("../content/aprender/laboratorio.es.json", import.meta.url), "utf8"));
  assert.equal(pack.stop2.title, "Guardar y respaldar la clave");
  assert.equal(pack.stop1.title, "Crear una clave de juguete");
  const hub = readFileSync(new URL("./aprender-hub.ts", import.meta.url), "utf8");
  assert.match(hub, /labStopTitle/);
  assert.match(hub, /pack\.warmup\.title/);
});

test("lab stop 2 neighbors are stop 1 and stop 3", () => {
  const near = neighborPlaces({ kind: "area", area: "laboratorio", paso: 2 });
  assert.deepEqual(near.prev, { kind: "area", area: "laboratorio", paso: 1 });
  assert.deepEqual(near.next, { kind: "area", area: "laboratorio", paso: 3 });
});
