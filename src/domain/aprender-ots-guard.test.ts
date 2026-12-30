import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { CSP_POLICY } from "./csp.ts";
import { LEGAL_EU } from "./legal-eu.ts";
import { THIRD_PARTIES } from "./third-parties.ts";
import { OTS_CALENDAR_HOSTS } from "./ots-calendars.ts";

test("Aprender stays local except one POST /ots from the confirm handler", () => {
  const dir = new URL("../components/aprender/", import.meta.url);
  const files = readdirSync(dir).filter((name) => name.endsWith(".tsx") || name.endsWith(".ts"));
  const fetches: { file: string; line: string }[] = [];
  for (const name of files) {
    const src = readFileSync(new URL(name, dir), "utf8");
    for (const line of src.split("\n")) {
      if (/\bfetch\s*\(/.test(line) || /XMLHttpRequest|sendBeacon|WebSocket/.test(line)) {
        fetches.push({ file: name, line: line.trim() });
      }
    }
  }
  const album = fetches.filter((row) => row.file === "album-21.tsx");
  assert.ok(album.length >= 1);
  const others = fetches.filter((row) => row.file !== "album-21.tsx");
  assert.deepEqual(others, []);
  const stamp = readFileSync(new URL("./aprender-stamp.ts", import.meta.url), "utf8");
  assert.equal((stamp.match(/\bfetchImpl\s*\(/g) ?? []).length, 1);
  assert.match(stamp, /OTS_POST_PATH/);
  assert.match(stamp, /method: "POST"/);
  const ui = readFileSync(new URL("../components/aprender/certificate-stamp.tsx", import.meta.url), "utf8");
  const confirmAt = ui.indexOf("onConfirm={async () => {");
  assert.ok(confirmAt > 0);
  assert.match(ui.slice(confirmAt), /await confirmCertificateStamp/);
  assert.equal((ui.match(/await confirmCertificateStamp/g) ?? []).length, 1);
  assert.doesNotMatch(ui.slice(0, confirmAt), /await confirmCertificateStamp/);
});

test("CSP is unchanged and calendar hosts stay off the browser CSP", () => {
  assert.doesNotMatch(CSP_POLICY, /opentimestamps|eternitywall|catallaxy/);
  const row = THIRD_PARTIES.find((p) => p.name === "Sello de tiempo");
  assert.ok(row);
  assert.equal(row?.side, "server");
  assert.deepEqual(row?.hosts, [...OTS_CALENDAR_HOSTS]);
  assert.equal(row?.country.es, "");
  assert.equal(row?.country.en, "");
  assert.equal(row?.country.pt, "");
  assert.equal(row?.hideHosts, true);
});

test("legal paragraph and third-party wording stay in es pt en", () => {
  const es = LEGAL_EU.es.blocks.find((b) => b.id === "terceros")?.body ?? "";
  const pt = LEGAL_EU.pt.blocks.find((b) => b.id === "terceros")?.body ?? "";
  const en = LEGAL_EU.en.blocks.find((b) => b.id === "terceros")?.body ?? "";
  assert.match(es, /Sello de tiempo con OpenTimestamps \(opcional\)/);
  assert.match(es, /Solo se envía una huella SHA-256 \(32 bytes\) calculada a partir del certificado y de un valor aleatorio/);
  assert.match(es, /ver «inmutabilidad»/);
  assert.match(es, /«Seguridad»/);
  assert.match(pt, /Selo de tempo com OpenTimestamps \(opcional\)/);
  assert.match(pt, /«Segurança»/);
  assert.match(pt, /«imutabilidade»/);
  assert.match(en, /OpenTimestamps timestamp \(optional\)/);
  assert.match(en, /«Security»/);
  assert.match(en, /«immutability»/);
  const row = THIRD_PARTIES.find((p) => p.name === "Sello de tiempo");
  assert.match(row?.why.es ?? "", /una huella derivada de tu certificado/);
  assert.match(row?.why.pt ?? "", /uma impressão derivada do seu certificado/);
  assert.match(row?.why.en ?? "", /a fingerprint derived from your certificate/);
  const legal = readFileSync(new URL("./legal-eu.ts", import.meta.url), "utf8");
  assert.match(legal, /la fecha en que pediste el sello si los generás/);
  assert.match(legal, /the date you requested the timestamp if you generate them/);
  assert.match(legal, /a data em que você pediu o selo se você os gerar/);
  const ui = readFileSync(new URL("../components/aprender/certificate-stamp.tsx", import.meta.url), "utf8");
  assert.match(ui, /otsNeedDownload/);
  assert.doesNotMatch(ui, /beforeunload/);
  const copy = readFileSync(new URL("../content/aprender/copy.ts", import.meta.url), "utf8");
  assert.match(copy, /Todavía no descargaste los dos archivos\./);
  assert.match(copy, /Você ainda não baixou os dois arquivos\./);
  assert.match(copy, /You haven't downloaded both files yet\./);
});
