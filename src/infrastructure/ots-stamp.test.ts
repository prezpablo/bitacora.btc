import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { OTS_CALENDAR_HOSTS } from "../domain/ots-calendars.ts";
import { handleOtsStamp, OTS_IP_MAX } from "./ots-stamp.ts";
import { resetRateLimitMemory } from "./rate-limit.ts";

function headers(init: Record<string, string>) {
  return {
    get(name: string) {
      const key = Object.keys(init).find((k) => k.toLowerCase() === name.toLowerCase());
      return key ? init[key]! : null;
    },
  };
}

const digest = new Uint8Array(32).fill(7);

function base(extra: Record<string, string> = {}) {
  return headers({
    host: "bitacorabtc.org",
    origin: "https://bitacorabtc.org",
    "content-type": "application/octet-stream",
    "accept-language": "es",
    "x-forwarded-for": "203.0.113.10",
    ...extra,
  });
}

test("GET is 405, foreign Origin is 403, and 31 or 33 bytes are 400", async () => {
  resetRateLimitMemory();
  const get = await handleOtsStamp({
    method: "GET",
    url: "https://bitacorabtc.org/ots",
    headers: base(),
    body: digest,
  });
  assert.equal(get.status, 405);
  const foreign = await handleOtsStamp({
    method: "POST",
    url: "https://bitacorabtc.org/ots",
    headers: base({ origin: "https://evil.example" }),
    body: digest,
  });
  assert.equal(foreign.status, 403);
  const short = await handleOtsStamp({
    method: "POST",
    url: "https://bitacorabtc.org/ots",
    headers: base(),
    body: new Uint8Array(31),
  });
  assert.equal(short.status, 400);
  const long = await handleOtsStamp({
    method: "POST",
    url: "https://bitacorabtc.org/ots",
    headers: base(),
    body: new Uint8Array(33),
  });
  assert.equal(long.status, 400);
});

test("rate limit returns 429 with a translated message", async () => {
  resetRateLimitMemory();
  const fetchImpl: typeof fetch = async () => new Response(new Uint8Array([0, 1, 2]), { status: 200 });
  for (let i = 0; i < OTS_IP_MAX; i++) {
    const ok = await handleOtsStamp({
      method: "POST",
      url: "https://bitacorabtc.org/ots",
      headers: base(),
      body: digest,
      fetchImpl,
    });
    assert.equal(ok.status, 200);
  }
  const limited = await handleOtsStamp({
    method: "POST",
    url: "https://bitacorabtc.org/ots",
    headers: base({ "accept-language": "en" }),
    body: digest,
    fetchImpl,
  });
  assert.equal(limited.status, 429);
  assert.match(String((limited.body as { error: string }).error), /too many timestamp requests/i);
});

test("all calendars down is 502 and two of four up is 200", async () => {
  resetRateLimitMemory();
  const down: typeof fetch = async () => {
    throw new Error("down");
  };
  const fail = await handleOtsStamp({
    method: "POST",
    url: "https://bitacorabtc.org/ots",
    headers: base({ "x-forwarded-for": "203.0.113.11" }),
    body: digest,
    fetchImpl: down,
  });
  assert.equal(fail.status, 502);

  let n = 0;
  const two: typeof fetch = async (url) => {
    n += 1;
    const host = new URL(String(url)).hostname;
    if (host === OTS_CALENDAR_HOSTS[0] || host === OTS_CALENDAR_HOSTS[1]) {
      return new Response(Uint8Array.from([0x00, 0x01, 0x02, 0x03]), { status: 200 });
    }
    throw new Error("down");
  };
  const ok = await handleOtsStamp({
    method: "POST",
    url: "https://bitacorabtc.org/ots",
    headers: base({ "x-forwarded-for": "203.0.113.12" }),
    body: digest,
    fetchImpl: two,
  });
  assert.equal(ok.status, 200);
  const body = ok.body as { calendars: { host: string; stamp: string }[] };
  assert.equal(body.calendars.length, 2);
  assert.equal(n, 4);
});

test("the stamp route never logs and never writes files", async () => {
  resetRateLimitMemory();
  const dir = mkdtempSync(join(tmpdir(), "ots-"));
  const before = readdirSync(dir);
  const spies = ["log", "info", "warn", "error", "debug"] as const;
  const calls: string[] = [];
  const original = Object.fromEntries(spies.map((name) => [name, console[name]]));
  for (const name of spies) {
    console[name] = ((..._args: unknown[]) => {
      calls.push(name);
    }) as typeof console.log;
  }
  try {
    await handleOtsStamp({
      method: "POST",
      url: "https://bitacorabtc.org/ots",
      headers: base({ "x-forwarded-for": "203.0.113.13" }),
      body: digest,
      fetchImpl: async () => new Response(Uint8Array.from([9, 9, 9]), { status: 200 }),
    });
  } finally {
    for (const name of spies) console[name] = original[name] as typeof console.log;
  }
  assert.deepEqual(calls, []);
  assert.deepEqual(readdirSync(dir), before);
  const src = readFileSync(new URL("./ots-stamp.ts", import.meta.url), "utf8");
  assert.doesNotMatch(src, /console\./);
  assert.doesNotMatch(src, /writeFile|appendFile|openSqlite|createWriteStream/);
  assert.match(src, /tooManyMemory/);
  assert.doesNotMatch(src, /tooMany\(/);
  const hosts = readFileSync(new URL("../domain/ots-calendars.ts", import.meta.url), "utf8");
  for (const host of OTS_CALENDAR_HOSTS) assert.match(hosts, new RegExp(host.replaceAll(".", "\\.")));
  assert.equal(OTS_CALENDAR_HOSTS.length, 4);
});
