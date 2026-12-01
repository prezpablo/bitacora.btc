import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { STATUES, statueGlow } from "./statues.ts";

const IDS = ["budapest", "lugano", "el-zonte", "tokyo", "hanoi", "new-york", "vienna", "buenos-aires"] as const;

test("pinned statues match the approved set", () => {
  assert.deepEqual(
    STATUES.map((s) => s.id),
    [...IDS],
  );
  assert.equal(
    STATUES.some((s) => s.id === "miami" || s.id === "hong-kong"),
    false,
  );
  const at: Record<string, [number, number]> = {
    "el-zonte": [13.4954011, -89.4424197],
    lugano: [46.0044337, 8.9565966],
    tokyo: [35.6889169, 139.7285756],
    hanoi: [20.9973156, 105.8683697],
    "new-york": [40.706877, -74.0112654],
  };
  for (const [id, [lat, lon]] of Object.entries(at)) {
    const s = STATUES.find((row) => row.id === id);
    assert.ok(s, id);
    assert.equal(s.lat, lat, id);
    assert.equal(s.lon, lon, id);
  }
  for (const s of STATUES) {
    if (s.img) assert.equal(existsSync(new URL(`../../public${s.img}`, import.meta.url)), true, s.id);
    else assert.equal(s.img, undefined, s.id);
  }
  const luganoImg = STATUES.find((s) => s.id === "lugano")?.img;
  assert.equal(luganoImg, "/statues/lugano.jpg");
  for (const id of ["tokyo", "hanoi", "new-york"]) {
    assert.equal(STATUES.find((s) => s.id === id)?.img, luganoImg, id);
  }
  const globe = readFileSync(new URL("../components/map/world-globe.tsx", import.meta.url), "utf8");
  const map = readFileSync(new URL("../components/map/spend-map.tsx", import.meta.url), "utf8");
  const i18n = readFileSync(new URL("../lib/i18n.ts", import.meta.url), "utf8");
  assert.match(globe, /statueGlow/);
  assert.match(map, /statueGlow/);
  assert.match(map, /statue-fallback/);
  assert.match(globe, /statueFallback/);
  const glow = statueGlow(24);
  assert.match(glow.shadow, /#ffe08a/);
  assert.ok(glow.pad >= 8);
  for (const s of STATUES) {
    for (const key of [s.nameKey, s.whereKey, s.aboutKey, s.creditKey]) {
      if (!key) continue;
      assert.equal([...i18n.matchAll(new RegExp(`${key}:`, "g"))].length, 3, key);
    }
  }
  assert.match(i18n, /statueZonteAbout: "Serie 21 Nodes, de Valentina Picozzi, 2025."/);
  assert.match(i18n, /statueZonteAbout: "21 Nodes series, by Valentina Picozzi, 2025."/);
  assert.match(i18n, /statueZonteAbout: "Série 21 Nodes, de Valentina Picozzi, 2025."/);
  assert.match(i18n, /statueLuganoAbout: "Serie 21 Nodes, de Valentina Picozzi, 2024. Reinstalada el 24 de octubre de 2025."/);
  assert.match(i18n, /statueLuganoAbout: "21 Nodes series, by Valentina Picozzi, 2024. Reinstalled on 24 October 2025."/);
  assert.match(i18n, /statueLuganoAbout: "Série 21 Nodes, de Valentina Picozzi, 2024. Reinstalada em 24 de outubro de 2025."/);
  assert.match(i18n, /statueLuganoCredit: "Foto: StellarDancingDuck, CC BY-SA 4.0."/);
  assert.match(i18n, /statueLuganoCredit: "Photo: StellarDancingDuck, CC BY-SA 4.0."/);
  assert.match(i18n, /solo los sábados/);
  assert.match(i18n, /on Saturdays only/);
  assert.match(i18n, /só aos sábados/);
  assert.match(i18n, /No está abierta libremente al público/);
  assert.match(i18n, /Not freely open to the public/);
  assert.match(i18n, /Não é aberta livremente ao público/);
  assert.equal(
    [...i18n.matchAll(/Foto de la estatua de Lugano \(mismo diseño\): StellarDancingDuck, CC BY-SA 4\.0\./g)].length,
    3,
  );
  assert.equal(
    [...i18n.matchAll(/Photo of the Lugano statue \(same design\): StellarDancingDuck, CC BY-SA 4\.0\./g)].length,
    3,
  );
  assert.equal(
    [...i18n.matchAll(/Foto da peça de Lugano \(mesmo design\): StellarDancingDuck, CC BY-SA 4\.0\./g)].length,
    3,
  );
});
