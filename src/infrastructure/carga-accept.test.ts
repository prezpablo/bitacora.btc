import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("comercio, comunidad y anuncio devuelven CARGA sin gastar el captcha al rechazar", () => {
  const run = spawnSync(
    process.execPath,
    ["--experimental-strip-types", "--import", "./scripts/register-ts-alias.mjs", "src/infrastructure/carga-flow-check.ts"],
    { encoding: "utf8", timeout: 120_000 },
  );
  assert.equal(run.status, 0, `${run.stdout || ""}\n${run.stderr || ""}`);
  assert.match(run.stdout || "", /SHOP CARGA-/);
  assert.match(run.stdout || "", /COMM CARGA-/);
  assert.match(run.stdout || "", /PIN CARGA-/);
  assert.match(run.stdout || "", /WATER water/);
});

test("D-HOWTO-02 el alta del servidor rechaza un pin en el agua", () => {
  const accept = readFileSync(new URL("./carga-accept.ts", import.meta.url), "utf8");
  const waterAt = accept.indexOf("listingOnLand(lat, lon)");
  const capAt = accept.indexOf("consumeCaptchaTicket", waterAt);
  assert.ok(waterAt > 0 && capAt > waterAt);
  assert.match(accept, /error: "water"/);
});

test("el mapa enseña el código y el pin nuevo no lo tapa una comunidad", () => {
  const map = readFileSync(new URL("../components/map/spend-map.tsx", import.meta.url), "utf8");
  const portal = map.indexOf("createPortal");
  const token = map.indexOf("pendingCarga?.token");
  const drop = map.indexOf('drop && dropKind === "pick"');
  const comm = map.indexOf(") : selComm ?");
  assert.ok(portal > 0 && token > portal);
  assert.ok(drop > 0 && comm > drop);
  const accept = readFileSync(new URL("./carga-accept.ts", import.meta.url), "utf8");
  const shopAt = accept.indexOf('atLimit(clientKey("map-add")');
  const shopCap = accept.indexOf("consumeCaptchaTicket", shopAt);
  assert.ok(shopAt > 0 && shopCap > shopAt);
  const pinAt = accept.indexOf('atLimit(clientKey("pin")');
  const pinCap = accept.lastIndexOf("consumeCaptchaTicket");
  assert.ok(pinAt > 0 && pinCap > pinAt);
  const fns = readFileSync(new URL("./server-fns.ts", import.meta.url), "utf8");
  const patch = fns.slice(fns.indexOf("export const submitListingPatch"), fns.indexOf("export const verifyListingPatch"));
  const patchAt = patch.indexOf('atLimit(clientKey("patch"), 6');
  const patchCap = patch.indexOf("consumeCaptchaTicket");
  const patchToo = patch.indexOf('tooMany(clientKey("patch"), 6');
  assert.ok(patchAt > 0 && patchCap > patchAt && patchToo > patchCap);
});
