import assert from "node:assert/strict";
import { test } from "node:test";
import {
  emptyLecturaReads,
  hashForPlace,
  hrefForPlace,
  neighborPlaces,
  labViewFromPlace,
  parseAprenderPlace,
  placeFromLegacyHash,
  placeIsStep,
  planAprenderHistory,
  resolveAprenderPlace,
  retainHomeSearch,
  samePlace,
  searchFromPlace,
  stringifyHomeSearch,
} from "./aprender-nav.ts";

test("laboratorio paso 2 is the deep-link stop", () => {
  const place = parseAprenderPlace({ aprender: "laboratorio", paso: 2 });
  assert.deepEqual(place, { kind: "area", area: "laboratorio", paso: 2 });
  assert.equal(labViewFromPlace(place), "2");
  assert.equal(hrefForPlace(place), "/?aprender=laboratorio&paso=2");
});

test("TanStack may parse paso as a number or a string", () => {
  assert.deepEqual(parseAprenderPlace({ aprender: "laboratorio", paso: "2" }), {
    kind: "area",
    area: "laboratorio",
    paso: 2,
  });
  assert.deepEqual(parseAprenderPlace({ aprender: "lecturas", paso: "5" }), {
    kind: "area",
    area: "lecturas",
    paso: 5,
  });
});

test("invalid area or paso falls back to the hub without throwing", () => {
  assert.deepEqual(parseAprenderPlace({ aprender: "taller", paso: 1 }), { kind: "hub" });
  assert.deepEqual(parseAprenderPlace({ aprender: "lecturas", paso: 9 }), { kind: "hub" });
  assert.deepEqual(parseAprenderPlace({ aprender: "cuaderno", paso: 0 }), { kind: "hub" });
  assert.deepEqual(parseAprenderPlace({ aprender: "laboratorio", paso: 5 }), { kind: "hub" });
  assert.deepEqual(parseAprenderPlace({ paso: 2 }), { kind: "hub" });
  assert.deepEqual(parseAprenderPlace({ aprender: "lecturas", paso: "dos" }), { kind: "hub" });
  assert.deepEqual(parseAprenderPlace({}), { kind: "hub" });
  assert.deepEqual(retainHomeSearch({ aprender: "???", paso: "x", lang: "pt" }), { lang: "pt" });
});

test("valid area without paso stays on the area entry", () => {
  assert.deepEqual(parseAprenderPlace({ aprender: "laboratorio" }), { kind: "area", area: "laboratorio" });
  assert.equal(labViewFromPlace({ kind: "area", area: "laboratorio" }), "map");
  assert.deepEqual(parseAprenderPlace({ aprender: "laboratorio", paso: 0 }), {
    kind: "area",
    area: "laboratorio",
    paso: 0,
  });
  assert.deepEqual(parseAprenderPlace({ aprender: "cuaderno", paso: 4 }), {
    kind: "area",
    area: "cuaderno",
    paso: 4,
  });
});

test("retainHomeSearch keeps lang beside aprender params", () => {
  assert.deepEqual(retainHomeSearch({ lang: "en", aprender: "laboratorio", paso: 2, extra: 1 }), {
    lang: "en",
    aprender: "laboratorio",
    paso: 2,
  });
  assert.deepEqual(retainHomeSearch({}), {});
});

test("legacy hashes map to Lecturas steps and the hub", () => {
  assert.deepEqual(placeFromLegacyHash("#historia"), { kind: "area", area: "lecturas", paso: 2 });
  assert.deepEqual(placeFromLegacyHash("conciencia"), { kind: "area", area: "lecturas", paso: 1 });
  assert.deepEqual(placeFromLegacyHash("#faq-seo"), { kind: "area", area: "lecturas", paso: 1 });
  assert.deepEqual(placeFromLegacyHash("#minado"), { kind: "area", area: "lecturas", paso: 3 });
  assert.deepEqual(placeFromLegacyHash("#pulso"), { kind: "area", area: "lecturas", paso: 4 });
  assert.deepEqual(placeFromLegacyHash("#repaso"), { kind: "area", area: "lecturas", paso: 5 });
  assert.deepEqual(placeFromLegacyHash("#cuaderno"), { kind: "area", area: "cuaderno", antes: true });
  assert.deepEqual(placeFromLegacyHash("#aprender"), { kind: "hub" });
  assert.equal(placeFromLegacyHash("#mapa"), null);
  assert.equal(hashForPlace({ kind: "area", area: "lecturas", paso: 2 }), "historia");
});

test("search wins over hash; a bare legacy hash still resolves", () => {
  assert.deepEqual(resolveAprenderPlace({}, "#historia"), { kind: "area", area: "lecturas", paso: 2 });
  assert.deepEqual(resolveAprenderPlace({ aprender: "laboratorio", paso: 2 }, "#historia"), {
    kind: "area",
    area: "laboratorio",
    paso: 2,
  });
  assert.deepEqual(resolveAprenderPlace({ aprender: "nope" }, "#historia"), { kind: "hub" });
});

test("history plan skips duplicates and can replace a legacy landing", () => {
  const stop = parseAprenderPlace({ aprender: "laboratorio", paso: 2 });
  const hub = parseAprenderPlace({});
  assert.equal(planAprenderHistory(stop, stop), "noop");
  assert.equal(planAprenderHistory(hub, stop), "push");
  assert.equal(planAprenderHistory(hub, stop, "replace"), "replace");
  assert.equal(samePlace(stop, parseAprenderPlace({ aprender: "laboratorio", paso: "2" })), true);
});

test("href keeps lang before the hash and omits hub params", () => {
  assert.equal(hrefForPlace({ kind: "hub" }, "pt"), "/?lang=pt");
  assert.equal(
    hrefForPlace({ kind: "area", area: "lecturas", paso: 2 }, "es", "historia"),
    "/?lang=es&aprender=lecturas&paso=2#historia",
  );
  assert.equal(stringifyHomeSearch(searchFromPlace({ kind: "hub" })), "");
});

test("lectura read marks are in the data model and start unread", () => {
  const marks = emptyLecturaReads();
  assert.equal(marks.historia.read, false);
  assert.equal(marks.historia.readAt, null);
  assert.deepEqual(Object.keys(marks), ["conciencia", "historia", "minado", "pulso", "repaso"]);
});

test("cuaderno scenes, myths, and labs count as steps so the mobile header can hide", () => {
  assert.equal(placeIsStep(parseAprenderPlace({ aprender: "cuaderno", escena: "u1-s1-entre-personas" })), true);
  assert.equal(placeIsStep(parseAprenderPlace({ aprender: "cuaderno", mitos: 1 })), true);
  assert.equal(placeIsStep(parseAprenderPlace({ aprender: "cuaderno", lab: "quantum" })), true);
  assert.equal(placeIsStep(parseAprenderPlace({ aprender: "cuaderno", paso: 2 })), true);
  assert.equal(placeIsStep(parseAprenderPlace({ aprender: "cuaderno" })), false);
  assert.equal(placeIsStep(parseAprenderPlace({})), false);
});

test("old cuaderno paso 1 still opens U0 and antes is the first step", () => {
  assert.deepEqual(parseAprenderPlace({ aprender: "cuaderno", paso: 1 }), {
    kind: "area",
    area: "cuaderno",
    paso: 1,
  });
  assert.deepEqual(parseAprenderPlace({ aprender: "cuaderno", paso: "antes" }), {
    kind: "area",
    area: "cuaderno",
    antes: true,
  });
  assert.equal(hrefForPlace({ kind: "area", area: "cuaderno", antes: true }), "/?aprender=cuaderno&paso=antes");
  assert.deepEqual(parseAprenderPlace({ aprender: "album" }), { kind: "album" });
  assert.equal(hrefForPlace({ kind: "album" }), "/?aprender=album");
  assert.deepEqual(placeFromLegacyHash("#historia"), { kind: "area", area: "lecturas", paso: 2 });
  assert.deepEqual(placeFromLegacyHash("#cuaderno"), { kind: "area", area: "cuaderno", antes: true });
  assert.deepEqual(neighborPlaces({ kind: "area", area: "cuaderno", antes: true }).next, {
    kind: "area",
    area: "cuaderno",
    paso: 1,
  });
});

test("cuaderno scene and myths extras stay on a valid area", () => {
  assert.deepEqual(parseAprenderPlace({ aprender: "cuaderno", escena: "u1-s1-entre-personas" }), {
    kind: "area",
    area: "cuaderno",
    escena: "u1-s1-entre-personas",
  });
  assert.deepEqual(parseAprenderPlace({ aprender: "cuaderno", escena: "no-existe", mitos: 1 }), {
    kind: "area",
    area: "cuaderno",
    mitos: true,
  });
});
