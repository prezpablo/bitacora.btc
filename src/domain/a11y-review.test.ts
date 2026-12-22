import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

function read(path: string) {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

function langBlock(src: string, name: "es" | "en" | "pt") {
  const start = src.indexOf(name === "es" ? "const es = {" : `const ${name}:`);
  const end = src.indexOf("\nconst ", start + 10);
  return src.slice(start, end > start ? end : undefined);
}

test("create form reuses the public-proof line next to submit", () => {
  const form = read("components/map/map-compose-form.tsx");
  const edit = read("components/map/map-patch-form.tsx");
  assert.equal((form.match(/data-proof-public/g) || []).length, 2);
  assert.equal((form.match(/patchProofPublic/g) || []).length, 2);
  const editForm = edit.slice(edit.indexOf('data-form="patch"'), edit.indexOf("</form>"));
  assert.ok(editForm.indexOf("patchProofPublic") < editForm.indexOf("<PrivacyAccept"));
  assert.ok(editForm.indexOf("<PrivacyAccept") < editForm.indexOf('type="submit"'));
  for (const chunk of form.split('data-form="upload"').slice(1)) {
    const notice = chunk.indexOf("patchProofPublic");
    const consent = chunk.indexOf("<PrivacyAccept");
    const submit = chunk.indexOf('type="submit"');
    assert.ok(notice > 0 && consent > notice && submit > consent);
  }
});

test("geojs notice is the same idea in es, pt and en", () => {
  const copy = read("lib/i18n.ts");
  assert.equal((copy.match(/\bgeoIpNotice:/g) || []).length, 3);
  const es = langBlock(copy, "es");
  const en = langBlock(copy, "en");
  const pt = langBlock(copy, "pt");
  assert.match(
    es,
    /geoIpNotice: "Si no permitís el GPS, estimamos tu ubicación por tu IP con GeoJS \(EE\. UU\.\), que recibe tu IP\."/,
  );
  assert.match(
    pt,
    /geoIpNotice: "Se você não permitir o GPS, estimamos sua localização pelo seu IP com o GeoJS \(EUA\), que recebe seu IP\."/,
  );
  assert.match(
    en,
    /geoIpNotice: "If you don't allow GPS, we estimate your location from your IP with GeoJS \(US\), which receives your IP\."/,
  );
  assert.match(es, /geoIpMore: "Más info"/);
  assert.match(pt, /geoIpMore: "Mais info"/);
  assert.match(en, /geoIpMore: "More info"/);
  const globe = read("components/map/world-globe.tsx");
  const ask = globe.slice(
    globe.indexOf("function askJoin"),
    globe.indexOf("async function joinHere"),
  );
  assert.match(ask, /if \(!geoNotice\)/);
  assert.ok(ask.indexOf("setGeoNotice") < ask.indexOf("joinHere"));
  const join = globe.slice(globe.indexOf("async function joinHere"), globe.indexOf("const world"));
  const gps = join.indexOf("locateBest(true");
  const ip = join.indexOf("locateBest(false");
  assert.ok(gps > 0 && ip > gps);
  assert.ok(join.slice(gps, ip).includes("catch"));
  assert.match(join, /if \(!ipLine\.current\) return/);
  assert.ok(join.indexOf("if (!ipLine.current) return") < ip);
  assert.match(globe, /data-geo-ip-notice/);
  assert.match(globe, /legalHref\("terceros"/);
  const gated = globe.split("\n").find((line) => line.includes("{geoNotice ?"));
  assert.ok(gated && !gated.includes("geoIpNotice"));
  const cta = read("components/map/globe-cta.tsx");
  const ctaBody = cta.slice(cta.indexOf("return ("));
  assert.ok(ctaBody.indexOf("geo-ip-notice") < ctaBody.indexOf("onClick={onJoin}"));
});

test("language and version names start with the visible text", () => {
  const head = read("components/site-header.tsx");
  assert.match(head, /aria-label=\{`\$\{current\.short\} – \$\{t\("langAria"\)\}`\}/);
  assert.match(head, /aria-label=\{`\$\{rev\} – \$\{t\("footerCode"\)\}`\}/);
});

test("footer short links keep the full label in the accessible name", () => {
  const head = read("components/site-header.tsx");
  const fn = head.slice(head.indexOf("function FooterAnchor"), head.indexOf("function FooterDisclosure"));
  assert.match(fn, /className="sm:hidden">\{t\(item\.short\)\}/);
  assert.match(fn, /className="footer-rest"> \{t\(item\.label\)\}/);
  const css = read("styles.css");
  assert.match(css, /\.footer-rest \{[^}]*clip: rect\(0, 0, 0, 0\)/);
  const wide = css.slice(css.indexOf(".footer-rest {"));
  assert.match(wide, /@media \(width >= 40rem\) \{\s*\.footer-rest \{[^}]*position: static/);
});

test("social inputs have a visible label", () => {
  const row = read("components/map/social-row.tsx");
  const picker = row.slice(row.indexOf("export function SocialPicker"));
  assert.match(picker, /<label key=\{k\}/);
  assert.match(picker, /\{s\.label\}/);
  assert.ok(picker.indexOf("<label") < picker.indexOf("<input"));
});

test("disabled submit has visible helper text", () => {
  for (const file of ["components/map/map-compose-form.tsx", "components/map/map-patch-form.tsx"]) {
    const src = read(file);
    assert.match(src, /submitWhy/);
    assert.match(src, /aria-describedby=\{submitWhy \? hintId : undefined\}/);
    assert.match(src, /\{submitWhy\}/);
    assert.doesNotMatch(
      src,
      /title=\{[^}]*submitWhy|title=\{[^}]*blockedTitle|title=\{[^}]*reqHint/,
    );
  }
});

test("donar controls the dialog only while it is open", () => {
  const qr = read("components/contribute-qr.tsx");
  assert.match(qr, /aria-controls=\{open \? dialogId : undefined\}/);
  assert.match(qr, /id=\{dialogId\}/);
  assert.match(qr, /role="dialog"/);
  assert.doesNotMatch(qr, /aria-controls=\{titleId\}/);
});

test("consent mail follows Correo, not Responsable", () => {
  const src = read("components/privacy-accept.tsx");
  const body = src.slice(src.indexOf("return ("));
  const who = body.indexOf("{who}");
  const info = body.indexOf("{info}");
  const mail = body.indexOf("mailto:");
  assert.ok(who > 0 && info > who && mail > info);
});

test("focused form controls clear the sticky bar", () => {
  const css = read("styles.css");
  const mobile = css.slice(css.indexOf("@media (width < 40rem)"));
  assert.match(mobile, /scroll-padding-bottom:\s*calc\(22rem \+ var\(--storage-pad, 0px\)/);
  assert.match(mobile, /scroll-margin-bottom:\s*calc\(22rem \+ var\(--storage-pad, 0px\)/);
  assert.match(mobile, /html:has\(#storage-banner\) \.globe-cta\.is-pinned/);
  assert.match(read("components/map/map-compose-form.tsx"), /onFocus=\{liftAboveBar\}/);
  assert.match(read("components/map/map-patch-form.tsx"), /onFocus=\{liftAboveBar\}/);
});
