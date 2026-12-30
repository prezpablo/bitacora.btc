import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  canonicalCertificateBytes,
  certificateFields,
  commitmentFromCertificate,
  ensureCertSalt,
  randomCertSalt,
} from "./aprender-certificate.ts";
import {
  emptyProgress,
  exportProgressJson,
  importProgressJson,
  parseProgress,
  readProgress,
  touchVisit,
  writeProgress,
  type StorageLike,
} from "./aprender-progress.ts";
import { confirmCertificateStamp } from "./aprender-stamp.ts";
import { wipeAllLocalData, wipeUserData } from "../lib/storage-consent.ts";

function memoryStore(init: Record<string, string> = {}): StorageLike & { data: Record<string, string> } {
  const data = { ...init };
  return {
    data,
    getItem: (k) => (k in data ? data[k]! : null),
    setItem: (k, v) => {
      data[k] = v;
    },
    removeItem: (k) => {
      delete data[k];
    },
  };
}

test("canonical certificate bytes are stable and contain only the allowed fields", () => {
  const salt = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
  const once = canonicalCertificateBytes({ date: "2026-12-30", salt });
  const twice = canonicalCertificateBytes({ date: "2026-12-30", salt });
  assert.deepEqual(once, twice);
  const text = new TextDecoder().decode(once);
  assert.equal(
    text,
    '{"date":"2026-12-30","kind":"bitacora-aprender-cert","salt":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","site":"bitacorabtc.org","units":["u0","u1","u2","u3"],"v":1}',
  );
  assert.equal(text.includes(" "), false);
  const fields = certificateFields(once);
  assert.deepEqual(Object.keys(fields).sort(), ["date", "kind", "salt", "site", "units", "v"]);
  assert.equal(fields.date, "2026-12-30");
  assert.equal(String(fields.date).length, 10);
  assert.equal("nickname" in fields, false);
  assert.equal("nick" in fields, false);
  assert.equal("answers" in fields, false);
  assert.equal("findings" in fields, false);
  assert.match(String(fields.salt), /^[0-9a-f]{64}$/);
});

test("salt is 32 random bytes as 64 hex chars", () => {
  const salt = randomCertSalt((buf) => {
    buf.fill(0xab);
    return buf;
  });
  assert.equal(salt, "ab".repeat(32));
});

test("mount and visit do not create or write the salt", () => {
  const store = memoryStore();
  const visited = touchVisit(emptyProgress(), new Date("2026-12-30T12:00:00.000Z"));
  assert.equal(visited.certSalt, undefined);
  assert.equal(writeProgress(visited, store), true);
  const saved = JSON.parse(store.getItem("bitacora-aprender-v1")!) as Record<string, unknown>;
  assert.equal("certSalt" in saved, false);
  const hook = readFileSync(new URL("../components/aprender/use-aprender-progress.ts", import.meta.url), "utf8");
  const progressSrc = readFileSync(new URL("./aprender-progress.ts", import.meta.url), "utf8");
  assert.doesNotMatch(hook, /ensureCertSalt|certSalt|randomCertSalt/);
  assert.doesNotMatch(progressSrc, /ensureCertSalt|randomCertSalt/);
  const loaded = readProgress(store);
  assert.equal(loaded.certSalt, undefined);
});

test("ensureCertSalt writes a 64-hex salt only when asked", () => {
  const next = ensureCertSalt(emptyProgress(), (buf) => {
    buf.fill(0x11);
    return buf;
  });
  assert.equal(next.certSalt, "11".repeat(32));
  const again = ensureCertSalt(next, (buf) => {
    buf.fill(0x22);
    return buf;
  });
  assert.equal(again.certSalt, "11".repeat(32));
});

test("zod accepts a 64-hex optional salt and old exports without it still import", () => {
  const legacy = emptyProgress();
  const raw = JSON.parse(exportProgressJson(legacy)) as Record<string, unknown>;
  assert.equal("certSalt" in raw, false);
  const imported = importProgressJson(JSON.stringify(raw), "es");
  assert.equal(imported.ok, true);
  if (!imported.ok) return;
  assert.equal(imported.progress.certSalt, undefined);

  const withSalt = { ...raw, certSalt: "ab".repeat(32) };
  const ok = importProgressJson(JSON.stringify(withSalt), "pt");
  assert.equal(ok.ok, true);
  if (!ok.ok) return;
  assert.equal(ok.progress.certSalt, "ab".repeat(32));

  const bad = importProgressJson(JSON.stringify({ ...raw, certSalt: "zz" }), "en");
  assert.equal(bad.ok, false);
  const short = parseProgress({ ...emptyProgress(), certSalt: "ab".repeat(16) });
  assert.equal(short, null);
});

test("both wipes clear the salt stored in bitacora-aprender-v1", () => {
  const progress = { ...emptyProgress(), certSalt: "cd".repeat(32), stampedAt: "2026-12-30" };
  const mem = memoryStore({ "bitacora-aprender-v1": JSON.stringify(progress) });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { localStorage: mem, dispatchEvent: () => true },
  });
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: mem });
  wipeUserData();
  assert.equal(mem.getItem("bitacora-aprender-v1"), null);
  mem.setItem("bitacora-aprender-v1", JSON.stringify(progress));
  wipeAllLocalData();
  assert.equal(mem.getItem("bitacora-aprender-v1"), null);
});

test("confirm stamp POSTs the 32-byte digest and never the salt", async () => {
  const salt = "ef".repeat(32);
  const progress = { ...emptyProgress(), certSalt: salt };
  const calls: { url: string; body: Uint8Array }[] = [];
  const nonce = Uint8Array.from({ length: 16 }, (_, i) => i);
  const golden = JSON.parse(readFileSync(new URL("./fixtures/ots-golden.json", import.meta.url), "utf8")) as {
    calendars: { hex: string }[];
  };
  const fetchImpl: typeof fetch = async (url, init) => {
    const body = init?.body;
    const bytes = body instanceof Uint8Array ? body : new Uint8Array();
    calls.push({ url: String(url), body: bytes });
    return new Response(
      JSON.stringify({
        calendars: golden.calendars.map((row) => ({
          stamp: Buffer.from(row.hex, "hex").toString("base64"),
        })),
      }),
      { status: 200, headers: { "content-type": "application/json" } },
    );
  };
  const result = await confirmCertificateStamp({
    progress,
    fetchImpl,
    now: new Date("2026-12-30T15:00:00.000Z"),
    nonce,
  });
  assert.equal(result.ok, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0]?.url, "/ots");
  assert.equal(calls[0]?.body.length, 32);
  const posted = Buffer.from(calls[0]!.body).toString("utf8");
  assert.equal(posted.includes(salt), false);
  assert.equal(Buffer.from(calls[0]!.body).includes(Buffer.from(salt, "hex")), false);
  if (!result.ok) return;
  const certText = new TextDecoder().decode(result.certBytes);
  assert.match(certText, new RegExp(salt));
  const { commitment } = await commitmentFromCertificate(result.certBytes, nonce);
  assert.deepEqual(calls[0]?.body, commitment);
});

test("opening helpers do not fetch before confirm", () => {
  const stamp = readFileSync(new URL("./aprender-stamp.ts", import.meta.url), "utf8");
  const ui = readFileSync(new URL("../components/aprender/certificate-stamp.tsx", import.meta.url), "utf8");
  assert.match(stamp, /fetchImpl\(OTS_POST_PATH/);
  assert.match(ui, /confirmCertificateStamp/);
  assert.doesNotMatch(ui, /fetch\(/);
  const confirmAt = ui.indexOf("onConfirm={async () => {");
  const stampAt = ui.indexOf("await confirmCertificateStamp");
  assert.ok(confirmAt >= 0 && stampAt > confirmAt);
});
