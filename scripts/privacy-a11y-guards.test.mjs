import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { FOOTER_PROJECT_LINKS } from "../src/domain/nav.ts";
import { LEGAL_EU } from "../src/domain/legal-eu.ts";
import { legalHref } from "../src/lib/locale.ts";
import { readDeskSrc } from "./desk-src.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");

const FOOTER_LEGAL = [
  { id: "aviso", key: "legalAviso" },
  { id: "privacidad", key: "legalPrivacy" },
  { id: "cookies", key: "legalCookies" },
  { id: "accesibilidad", key: "legalA11y" },
  { id: "terminos", key: "legalTerms" },
  { id: "rights", key: "footerRights" },
];

function esCopy(key) {
  const src = read("src/lib/i18n.ts");
  const es = src.slice(src.indexOf("const es = {"), src.indexOf("\nconst en:"));
  const m = es.match(new RegExp(`\\n\\s*${key}: "([^"]*)"`));
  assert.ok(m, key);
  return m[1];
}

function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/.*$/gm, "$1");
}

function elementFromMarker(src, marker) {
  const at = src.indexOf(marker);
  assert.ok(at > 0, marker);
  const open = src.lastIndexOf("<", at);
  const tag = /^<([A-Za-z0-9]+)/.exec(src.slice(open))[1];
  const re = new RegExp(`<${tag}\\b|</${tag}>`, "g");
  re.lastIndex = open;
  let depth = 0;
  let m;
  while ((m = re.exec(src))) {
    if (m[0].startsWith("</")) {
      depth--;
      if (depth === 0) return src.slice(open, m.index + m[0].length);
    } else depth++;
  }
  throw new Error(`unclosed ${tag} for ${marker}`);
}

function anchors(chunk) {
  const out = [];
  const re = /<a\b([^>]*)>([\s\S]*?)<\/a>/g;
  let m;
  while ((m = re.exec(chunk))) {
    const attrs = m[1];
    const id = /data-legal="([^"]+)"/.exec(attrs)?.[1] || "";
    const literal = /href="([^"]*)"/.exec(attrs)?.[1] || "";
    const hash = /legalHref\(\s*"([^"]+)"/.exec(attrs)?.[1] || "";
    const key = /\{t\("([^"]+)"\)\}/.exec(m[2])?.[1] || "";
    const text = m[2]
      .replace(/\{[\s\S]*?\}/g, "")
      .replace(/\s+/g, " ")
      .trim();
    out.push({ id, literal, hash, key, text, attrs });
  }
  return out;
}

function formsOf(src) {
  const out = [];
  const re = /<form\b([^>]*)>/g;
  let m;
  while ((m = re.exec(src))) {
    const open = m.index + m[0].length;
    let depth = 1;
    let i = open;
    while (i < src.length && depth) {
      const next = src.slice(i).search(/<\/?form\b/i);
      if (next < 0) break;
      const at = i + next;
      if (src.startsWith("</form", at)) depth--;
      else depth++;
      if (depth === 0) {
        out.push({ attrs: m[1], body: src.slice(open, at) });
        i = at;
        break;
      }
      i = at + 5;
    }
  }
  return out;
}

function walkSrc(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (name === "node_modules") continue;
    try {
      if (readdirSync(p)) walkSrc(p, acc);
    } catch {
      if (/\.(ts|tsx|mjs|js)$/.test(name)) acc.push(p);
    }
  }
  return acc;
}

test("no Google Fonts in app source or Caddy", () => {
  const src = [
    "src/styles.css",
    "src/routes/__root.tsx",
    "src/components/seo-head.tsx",
    "deploy/Caddyfile",
  ]
    .map(read)
    .join("\n");
  assert.doesNotMatch(src, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
  assert.match(read("src/styles.css"), /@fontsource\/ubuntu/);
  // The page CSP lives in the app (nonce). Caddy must not repeat it or it overwrites that nonce.
  const csp = read("src/domain/csp.ts");
  assert.match(csp, /font-src 'self'/);
  assert.match(csp, /img-src 'self'/);
  assert.doesNotMatch(csp, /img-src[^"]*\shttps:\s/);
  assert.doesNotMatch(csp, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
});

test("legal anchors exist in LEGAL_EU", () => {
  const src = read("src/domain/legal-eu.ts");
  for (const lang of ["es", "en", "pt"]) {
    const ids = LEGAL_EU[lang].blocks.map((b) => b.id).filter(Boolean);
    for (const id of ["aviso", "privacidad", "cookies", "accesibilidad", "terminos", "codigo"]) {
      assert.ok(ids.includes(id), `${lang} ${id}`);
    }
    assert.deepEqual(ids, LEGAL_EU.es.blocks.map((b) => b.id).filter(Boolean));
  }
  assert.match(src, /Ley n\.º 18\.331/);
  assert.doesNotMatch(src, /Pablo Daniel Perez Correa/);
  assert.match(src, /Colonia del Sacramento/);
});

test("footer and banner link the four legal texts", () => {
  const header = read("src/components/site-header.tsx");
  const banner = read("src/components/storage-banner.tsx");
  const labif = read("src/components/labif-dossier.tsx");
  const shellLinks = anchors(elementFromMarker(header, "data-footer-legal"));
  const labifLinks = anchors(elementFromMarker(labif, "data-footer-legal"));
  assert.deepEqual(
    shellLinks.map((a) => a.id),
    FOOTER_LEGAL.map((l) => l.id),
  );
  assert.deepEqual(
    labifLinks.map((a) => a.id),
    FOOTER_LEGAL.map((l) => l.id),
  );
  for (let i = 0; i < FOOTER_LEGAL.length; i++) {
    const spec = FOOTER_LEGAL[i];
    assert.equal(shellLinks[i].key, spec.key);
    assert.equal(labifLinks[i].text, esCopy(spec.key));
    if (spec.id === "rights") {
      assert.match(shellLinks[i].attrs, /mailto:/);
      assert.match(labifLinks[i].attrs, /mailto:/);
    } else {
      assert.equal(shellLinks[i].hash, spec.id);
      assert.equal(labifLinks[i].literal, legalHref(spec.id, ""));
      assert.equal(legalHref(spec.id, ""), `/legal#${spec.id}`);
    }
  }
  const bannerLinks = anchors(banner).filter((a) => a.id);
  assert.deepEqual(
    bannerLinks.map((a) => a.id),
    ["cookies", "privacidad"],
  );
  assert.deepEqual(
    bannerLinks.map((a) => a.hash),
    ["cookies", "privacidad"],
  );
  assert.deepEqual(
    bannerLinks.map((a) => a.key),
    ["legalCookies", "legalPrivacy"],
  );
  assert.match(banner, /id="storage-banner"/);
  assert.match(banner, /role="region"/);
  assert.doesNotMatch(banner, /role="dialog"/);
  assert.match(banner, /legalHref\("cookies"/);
  assert.match(banner, /legalHref\("privacidad"/);
  const firstVisit = banner.slice(banner.indexOf("compact ? t(\"storeTitle\")"));
  assert.match(firstVisit, /storeLead/);
  assert.match(firstVisit, /data-legal="cookies"/);
  assert.match(firstVisit, /data-legal="privacidad"/);
  assert.match(read("src/components/skip-link.tsx"), /skipToContent/);
  assert.match(header, /id="contenido"/);
  assert.match(header, /SkipLink/);
  assert.equal(FOOTER_PROJECT_LINKS.find((link) => link.id === "datos")?.href, "/#datos");
  assert.match(header, /href=\{item\.href\}[^>]*min-h-6 min-w-6/);
  assert.match(labif, /SkipLink/);
  assert.match(labif, /id="contenido"/);
  assert.match(labif, /\.kicker \{ color: #9a5600/);
  const nf = read("src/lib/error-component.tsx");
  assert.match(nf, /SkipLink/);
  assert.match(nf, /id="contenido"/);
  assert.match(read("src/styles.css"), /:focus-visible/);
});

test("consent sits in the same form as submit on upload and patch", () => {
  const upload = formsOf(read("src/components/map/map-compose-form.tsx")).filter((f) =>
    /data-form="upload"/.test(f.attrs),
  );
  const patch = formsOf(read("src/components/map/map-patch-form.tsx")).filter((f) =>
    /data-form="patch"/.test(f.attrs),
  );
  assert.equal(upload.length, 2);
  assert.equal(patch.length, 1);
  for (const form of [...upload, ...patch]) {
    const consent = form.body.indexOf("<PrivacyAccept");
    const submit = form.body.indexOf('type="submit"');
    assert.ok(consent > 0, "consent block");
    assert.ok(submit > consent, "submit follows consent inside the same form");
  }
  const edit = patch[0].body;
  assert.match(edit, /patchProofPublic/);
  assert.ok(edit.indexOf("patchProofPublic") < edit.indexOf("<PrivacyAccept"));
  assert.match(edit, /mailto:\$\{LEGAL\.privacyEmail\}/);
  assert.match(edit, /patchWriteUs/);
  assert.ok(edit.indexOf("patchWriteUs") > edit.indexOf('type="submit"'));
});

test("every referenced /legal anchor resolves", () => {
  const blockIds = LEGAL_EU.es.blocks.map((b) => b.id).filter(Boolean);
  for (const lang of ["en", "pt"]) {
    assert.deepEqual(LEGAL_EU[lang].blocks.map((b) => b.id).filter(Boolean), blockIds);
  }
  const pageIds = new Set([...blockIds, "legal", "contacto"]);
  assert.match(read("src/components/dashboard/legal-eu.tsx"), /id="legal"/);
  assert.match(read("src/components/dashboard/legal-eu.tsx"), /id=\{b\.id\}/);
  assert.match(read("src/routes/legal.tsx"), /id="contacto"/);
  const refs = new Set();
  for (const file of walkSrc(join(root, "src"))) {
    if (file.endsWith(".test.ts")) continue;
    const src = stripComments(readFileSync(file, "utf8"));
    for (const m of src.matchAll(/\/legal#([a-z0-9-]+)/g)) refs.add(m[1]);
    for (const m of src.matchAll(/legalHref\(\s*"([^"]+)"/g)) {
      if (m[1] && m[1] !== "legal") refs.add(m[1]);
    }
  }
  const desk = stripComments(readDeskSrc());
  const redirect = desk.slice(desk.indexOf('h === "legal"'), desk.indexOf("legalHref("));
  for (const m of redirect.matchAll(/"([a-z0-9-]+)"/g)) {
    if (m[1] !== "legal") refs.add(m[1]);
  }
  assert.ok(
    refs.has("aviso") &&
      refs.has("privacidad") &&
      refs.has("cookies") &&
      refs.has("terminos") &&
      refs.has("accesibilidad"),
  );
  for (const id of refs) assert.ok(pageIds.has(id), id);
});

test("footer legal links are the same on every route", () => {
  const routes = readdirSync(join(root, "src/routes"))
    .filter((name) => name.endsWith(".tsx"))
    .sort();
  assert.deepEqual(routes, ["__root.tsx", "index.tsx", "labif.tsx", "legal.tsx", "mapa.tsx"]);
  assert.match(read("src/routes/index.tsx"), /from "@\/components\/dashboard\/desk"/);
  assert.match(read("src/components/dashboard/desk.tsx"), /<SiteShell/);
  assert.match(readDeskSrc(), /<SiteShell/);
  assert.match(read("src/routes/mapa.tsx"), /<SiteShell/);
  assert.match(read("src/routes/legal.tsx"), /<SiteShell/);
  assert.match(read("src/routes/labif.tsx"), /LabifDossier/);
  assert.match(read("src/components/labif-dossier.tsx"), /data-footer-legal/);
  assert.match(read("src/components/site-header.tsx"), /data-footer-legal/);
  // 404 y el error no pintan el pie del sitio. Sumar los enlaces ahí se vería.
  assert.doesNotMatch(read("src/lib/error-component.tsx"), /data-footer-legal|legalHref\(/);
});

test("forms gate on privacy checkbox", () => {
  for (const file of [
    "src/components/dashboard/contact.tsx",
    "src/components/dashboard/community-pins.tsx",
    "src/components/map/spend-map.tsx",
    "src/components/map/map-compose-form.tsx",
    "src/components/map/map-patch-form.tsx",
  ]) {
    const src = read(file);
    assert.match(src, /privacyOk/);
    assert.match(src, /if \(!privacyOk\)|disabled=\{[^}]*!privacyOk|&& privacyOk/);
  }
  assert.match(read("src/components/map/spend-map.tsx"), /if \(!privacyOk\)/);
  assert.match(read("src/components/map/map-compose-form.tsx"), /PrivacyAccept/);
  assert.match(
    read("src/components/map/map-compose-form.tsx"),
    /disabled=\{[^}]*!privacyOk|&& privacyOk/,
  );
  const patch = read("src/components/map/map-patch-form.tsx");
  const patchForm = patch.slice(patch.indexOf("<form"), patch.indexOf("</form>"));
  assert.ok(patchForm.includes("<form"), "edit form markup");
  assert.match(patchForm, /<PrivacyAccept/);
  assert.match(patchForm, /type="submit"/);
  assert.match(patchForm, /patchProofPublic/);
  assert.match(patchForm, /mailto:\$\{LEGAL\.privacyEmail\}/);
  assert.match(patchForm, /patchWriteUs/);
  assert.match(patch, /const \[privacyOk, setPrivacyOk\] = useState\(false\)/);
  assert.match(patch, /textVersion: LEGAL\.consentVersion/);
  assert.match(patch, /form: "patch"/);
  const proof = read("src/components/map/carga-proof-step.tsx");
  assert.match(proof, /fieldErr\(errId, Boolean\(err\)\)/);
  assert.match(proof, /role="alert"/);
  assert.match(proof, /publicNote/);
  const accept = read("src/components/privacy-accept.tsx");
  assert.match(accept, /aria-required/);
  assert.match(accept, /legalHref\("privacidad"/);
  assert.match(accept, /GitHub|consentPublishInfo/);
});

test("edit-proof copy has the same keys in es, en and pt", () => {
  const copy = read("src/lib/i18n.ts");
  for (const key of [
    "patchProofPublic",
    "patchWriteUs",
    "patchProofReject",
    "patchProofWhere",
    "patchNoLinks",
    "patchVouchLead",
    "patchVouchStep2",
    "patchVouchedBy",
    "patchMissing",
    "patchToken",
    "patchConsent",
  ]) {
    assert.equal([...copy.matchAll(new RegExp(`\\b${key}:`, "g"))].length, 3, key);
  }
  assert.match(copy, /La URL de la prueba queda guardada en el servidor/);
  assert.match(copy, /The proof URL is stored on the server/);
  assert.match(copy, /A URL da prova fica guardada no servidor/);
  assert.match(copy, /¿No podés probarlo\? Escribinos/);
  assert.match(copy, /Can't prove it\? Write to us/);
  assert.match(copy, /Não consegue provar\? Escreva para nós/);
  assert.match(copy, /Publicá el código en una de estas y pegá esa URL: \{list\}\./);
  assert.match(copy, /Publish the code on one of these and paste that URL: \{list\}\./);
  assert.match(copy, /Publique o código numa destas e cole essa URL: \{list\}\./);
});

test("Geo-IP on the map waits for extras or a locate gesture", () => {
  const map = read("src/components/map/spend-map.tsx");
  const idx = map.indexOf("if (!extrasAllowed())");
  assert.ok(idx > 0, "spend-map gates auto IP");
  const window = map.slice(idx, idx + 280);
  assert.match(window, /setGeo\("idle"\)/);
  assert.match(window, /locateBest\(false/);
});

test("language, ranges, map zoom and captcha stay at 24px, not 44", () => {
  const header = read("src/components/site-header.tsx");
  const pulse = read("src/components/dashboard/news-cycle.tsx");
  const seg = read("src/components/dashboard/segmented.tsx");
  const cap = read("src/components/map/captcha.tsx");
  const css = read("src/styles.css");
  assert.match(header, /min-h-6 min-w-6/);
  assert.match(pulse, /min-h-6 min-w-6/);
  assert.match(seg, /min-h-6 min-w-6/);
  assert.doesNotMatch(seg, /min-h-11/);
  assert.match(cap, /min-h-6 min-w-6/);
  assert.match(css, /\.leaflet-bar a \{[^}]*min-height: 1\.5rem/);
  assert.match(css, /\.chip \{[^}]*min-width: 1\.5rem/);
  assert.doesNotMatch(read("scripts/probe-a11y.mjs"), /wcag22aaa/);
});

test("public CSV snapshots drop CARGA tokens", () => {
  assert.match(read("src/infrastructure/map-csv-io.ts"), /stringifyMapCsvPublic/);
  assert.match(read("src/infrastructure/pins-io.ts"), /stringifyPinsCsvPublic/);
  const pins = read("public/data/pins.csv");
  assert.doesNotMatch(pins, /CARGA-|BIT-[A-Z0-9]{4,}/);
});

test("legal copy lives on /legal, not on the home desk", () => {
  const desk = readDeskSrc();
  assert.doesNotMatch(desk, /LegalEu/);
  assert.match(read("src/routes/legal.tsx"), /LegalEu/);
  assert.match(read("src/routes/legal.tsx"), /ContactBlock/);
  assert.match(desk, /location\.replace\(legalHref\(/);
  const nav = read("src/domain/nav.ts");
  assert.match(nav, /hash: "privacidad"/);
  assert.match(nav, /hash: "contacto"/);
  assert.match(read("src/components/site-header.tsx"), /LEGAL_NAV/);
});

test("map tiles are OpenFreeMap then OpenTopoMap, never OSMF or Carto keys", () => {
  const map = read("src/components/map/spend-map.tsx");
  const tiles = read("src/domain/map-tiles.ts");
  const caddy = read("deploy/Caddyfile");
  const csp = read("src/domain/csp.ts");
  assert.match(tiles, /tiles\.openfreemap\.org/);
  assert.match(tiles, /tile\.openstreetmap\.fr\/hot/);
  assert.match(map, /OFM_STYLE/);
  assert.match(map, /OSMFR_URL/);
  assert.match(map, /OTM_URL/);
  assert.doesNotMatch(map, /arcgisonline/);
  assert.doesNotMatch(map, /World_Street_Map/);
  assert.doesNotMatch(map, /tile\.openstreetmap\.org/);
  assert.doesNotMatch(map, /basemaps\.cartocdn/);
  assert.match(read("src/components/map/map-gate.tsx"), /rel="preconnect"/);
  assert.match(read("src/lib/map-query.ts"), /prefetchMapPins/);
  assert.match(csp, /tiles\.openfreemap\.org/);
  assert.match(csp, /tile\.opentopomap\.org/);
  assert.match(csp, /tile\.openstreetmap\.fr/);
  assert.doesNotMatch(csp, /arcgisonline/);
  assert.doesNotMatch(csp, /tile\.openstreetmap\.org/);
  assert.doesNotMatch(csp, /basemaps\.cartocdn/);
  assert.doesNotMatch(caddy, /arcgisonline/);
  assert.doesNotMatch(caddy, /tile\.openstreetmap\.org/);
  assert.doesNotMatch(caddy, /basemaps\.cartocdn/);
});
