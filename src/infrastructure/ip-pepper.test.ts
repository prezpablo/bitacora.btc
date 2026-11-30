import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { hashIp, MISSING_IP_PEPPER, resolveIpPepper } from "./ip-pepper.ts";

test("development keeps a local pepper when the env var is unset", () => {
  assert.equal(resolveIpPepper({ NODE_ENV: "development" }), "bitacora.btc");
  assert.equal(resolveIpPepper({}), "bitacora.btc");
  assert.equal(resolveIpPepper({ BITACORA_SQLITE: "/tmp/dev.sqlite" }), "/tmp/dev.sqlite");
});

test("production refuses a missing pepper and names the variable", () => {
  assert.throws(() => resolveIpPepper({ NODE_ENV: "production" }), /BITACORA_IP_PEPPER/);
  try {
    resolveIpPepper({ NODE_ENV: "production" });
    assert.fail("expected throw");
  } catch (error) {
    assert.equal(error instanceof Error ? error.message : "", MISSING_IP_PEPPER);
  }
});

test("a production build script does not require the pepper", () => {
  assert.equal(
    resolveIpPepper({ NODE_ENV: "production", npm_lifecycle_event: "build:vps" }),
    "bitacora.btc",
  );
});

test("an explicit pepper is what the HMAC uses", () => {
  const pepper = "not-the-public-fallback";
  const hashed = hashIp("203.0.113.9", pepper);
  assert.equal(hashed, hashIp("203.0.113.9", pepper));
  assert.notEqual(hashed, hashIp("203.0.113.9", "bitacora.btc"));
  assert.equal(resolveIpPepper({ NODE_ENV: "production", BITACORA_IP_PEPPER: `  ${pepper}  ` }), pepper);
});

test("the nitro plugin runs the production check at startup", () => {
  const src = readFileSync(new URL("../../server/plugins/ip-pepper.ts", import.meta.url), "utf8");
  assert.match(src, /assertProductionIpPepper/);
  assert.match(src, /process\.exit\(1\)/);
});
