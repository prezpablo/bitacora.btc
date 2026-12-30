import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { LEGAL_EU } from "./legal-eu.ts";
import { legalHref } from "../lib/locale.ts";
import { legalFilled } from "./legal-config.ts";

const ANCHORS = ["aviso", "privacidad", "cookies", "accesibilidad", "terminos"];

test("terms has fourteen rules and a 5 business-day takedown", () => {
  const dispute = /5 días hábiles|5 business days|5 dias úteis/;
  for (const lang of ["es", "en", "pt"] as const) {
    const ids = LEGAL_EU[lang].blocks.map((b) => b.id).filter(Boolean);
    for (const id of ANCHORS) assert.ok(ids.includes(id), `${lang} ${id}`);
    assert.ok(ids.includes("anexo"));
    const terms = LEGAL_EU[lang].blocks.find((b) => b.id === "terminos");
    assert.equal(terms?.clauses?.length, 14);
    const titles = (terms?.clauses || []).map((c) => c.title);
    for (let n = 1; n <= 14; n++) assert.match(titles[n - 1] || "", new RegExp(`^${n}\\.`));
    const joined = (terms?.clauses || []).map((c) => c.body).join("\n");
    assert.match(joined, dispute);
    assert.match(joined, /retiramos ese contenido en 5 días hábiles|take that content down within 5 business days|retiramos esse conteúdo em 5 dias úteis/);
    assert.doesNotMatch(joined, /plazo propio de disputa|no separate dispute deadline|prazo próprio de disputa/);
    assert.doesNotMatch(joined, /\[PLAZO|sigue la ODbL|remains under the ODbL as a derived|ficha derivada/);
    assert.match(joined, /no se afirma aquí|is not stated here|não é afirmada aqui/);
  }
});

test("kicker does not lead with the GDPR", () => {
  const src = readFileSync(new URL("../lib/i18n.ts", import.meta.url), "utf8");
  const kickers = [...src.matchAll(/legalKicker: "([^"]+)"/g)].map((m) => m[1]);
  assert.equal(kickers.length, 3);
  for (const k of kickers) assert.doesNotMatch(k, /^(RGPD|GDPR)/);
});

test("legal links keep the language query and the anchor", () => {
  assert.equal(legalHref("terminos", "?lang=pt"), "/legal?lang=pt#terminos");
  assert.equal(legalHref("aviso", ""), "/legal#aviso");
  assert.equal(legalHref("legal", "?lang=en"), "/legal?lang=en");
});

test("the legal title names the texts and a bracket date stays hidden", () => {
  const src = readFileSync(new URL("../lib/i18n.ts", import.meta.url), "utf8");
  assert.match(src, /legalTitle: "Textos legales"/);
  assert.match(src, /legalTitle: "Legal"/);
  assert.match(src, /legalTitle: "Textos legais"/);
  assert.match(src, /Esta versión reemplaza a las anteriores\. Si necesitás el texto de una versión anterior, pedilo a privacidad@bitacorabtc\.org\./);
  assert.match(src, /This version replaces earlier ones\. If you need the text of an earlier version, ask privacidad@bitacorabtc\.org\./);
  assert.match(src, /Esta versão substitui as anteriores\. Se você precisar do texto de uma versão anterior, peça a privacidad@bitacorabtc\.org\./);
  assert.doesNotMatch(src, /Versiones anteriores: 2\.0, 2\.2 y 2\.4|Earlier versions: 2\.0, 2\.2 and 2\.4|Versões anteriores: 2\.0, 2\.2 e 2\.4/);
  assert.match(src, /legalUpdated: "Última actualización: 30 de diciembre de 2026\."/);
  assert.match(src, /legalUpdated: "Last updated: 30 December 2026\."/);
  assert.match(src, /legalUpdated: "Última atualização: 30 de dezembro de 2026\."/);
  const page = readFileSync(new URL("../components/dashboard/legal-eu.tsx", import.meta.url), "utf8");
  assert.match(page, /legalFilled\(LEGAL\.vigencia\)/);
  assert.doesNotMatch(page, /FECHA_VIGENCIA/);
  assert.equal(legalFilled("[FECHA_VIGENCIA]"), false);
  const i18n = readFileSync(new URL("../lib/i18n.ts", import.meta.url), "utf8");
  assert.match(i18n, /legalUpdated: "Última actualización: 30 de diciembre de 2026\."/);
  assert.match(i18n, /legalUpdated: "Last updated: 30 December 2026\."/);
  assert.match(i18n, /legalUpdated: "Última atualização: 30 de dezembro de 2026\."/);
});

test("open gaps and the plan are not published", () => {
  const legal = readFileSync(new URL("./legal-eu.ts", import.meta.url), "utf8");
  assert.doesNotMatch(legal, /Brechas en curso|Open gaps|Falhas em curso|\nPlan:|\nPlano:/);
});

test("the breach notice does not say when it applies", () => {
  const legal = readFileSync(new URL("./legal-eu.ts", import.meta.url), "utf8");
  assert.doesNotMatch(legal, /cuando corresponda|quando for o caso|where it applies, the people/);
  assert.match(legal, /Si detectamos una vulneración de seguridad que afecte datos personales, empezamos a tomar medidas para contenerla dentro de las 24 horas\./);
  assert.doesNotMatch(legal, /violación de seguridad|en 24 horas se mitiga/);
  assert.match(legal, /If we detect a security breach that affects personal data, we start taking measures to contain it within 24 hours\./);
  assert.doesNotMatch(legal, /it is contained within 24 hours|reported to the URCDP within 72 hours/);
  assert.match(legal, /Se detectarmos uma violação de segurança que afete dados pessoais, começamos a tomar medidas para contê-la dentro de 24 horas\./);
  assert.doesNotMatch(legal, /em 24 horas ela é contida/);
  assert.match(legal, /where the GDPR applies/);
});

test("storage keys are the real ones and the map pulse is not a key", () => {
  const legal = readFileSync(new URL("./legal-eu.ts", import.meta.url), "utf8");
  assert.match(legal, /bitacora-storage", "localStorage"/);
  assert.match(legal, /bitacora-xp-pending", "sessionStorage"/);
  assert.match(legal, /bitacora-map-pending", "localStorage y sessionStorage/);
  assert.match(legal, /El idioma no se guarda/);
  assert.doesNotMatch(legal, /bitacora-hit/);
  assert.doesNotMatch(legal, /grok-auth/);
});

test("the opening stays on Uruguayan law and points at the annex", () => {
  const legal = readFileSync(new URL("./legal-eu.ts", import.meta.url), "utf8");
  const leads = [...legal.matchAll(/\n {2}lead: "([^"]+)"/g)].map((m) => m[1] ?? "");
  assert.equal(leads.length, 3);
  for (const lead of leads) {
    assert.match(lead, /18\.331/);
    assert.match(lead, /anexo|annex/);
    assert.doesNotMatch(lead, /RGPD|GDPR|ePrivacy|EEE|EEA/);
  }
  assert.match(legal, /13\.709\/2018/);
  assert.match(legal, /25\.326/);
});

test("scrollable legal tables are named keyboard regions", () => {
  const page = readFileSync(new URL("../components/dashboard/legal-eu.tsx", import.meta.url), "utf8");
  const fnStart = page.indexOf("function LegalTable");
  const fnEnd = page.indexOf("export function LegalEu");
  assert.ok(fnStart >= 0 && fnEnd > fnStart);
  const fn = page.slice(fnStart, fnEnd);
  const tableAt = fn.indexOf("<table");
  assert.ok(tableAt > 0);
  const wrapper = fn.slice(0, tableAt);
  assert.match(wrapper, /overflow-x-auto/);
  assert.match(wrapper, /tabIndex=\{0\}/);
  assert.match(wrapper, /role="region"/);
  assert.match(wrapper, /aria-labelledby=\{labelId\}/);
  assert.match(wrapper, /focus-visible:outline-2/);
  assert.match(wrapper, /focus-visible:outline-offset-2/);
  assert.match(wrapper, /focus-visible:outline-\[#9a5600\]/);
  assert.doesNotMatch(fn.slice(tableAt), /tabIndex=\{0\}|role="region"|aria-labelledby/);
  assert.match(page, /id=\{b\.id && b\.table \? `\$\{b\.id\}-heading` : undefined\}/);
  assert.match(page, /\{b\.title\}/);
  assert.match(page, /b\.table && b\.id \? <LegalTable table=\{b\.table\} labelId=\{`\$\{b\.id\}-heading`\} \/> : null/);
  assert.doesNotMatch(wrapper, /<caption|aria-label=/);
  assert.doesNotMatch(fn, /<caption/);
  for (const lang of ["es", "en", "pt"] as const) {
    const withTable = LEGAL_EU[lang].blocks.filter((b) => b.table);
    assert.deepEqual(
      withTable.map((b) => b.id),
      ["privacidad", "cookies"],
    );
    for (const block of withTable) {
      assert.ok(block.title.trim().length > 0, `${lang} ${block.id}`);
    }
  }
});

test("Spanish legal terms are said in Spanish the first time", () => {
  const legal = readFileSync(new URL("./legal-eu.ts", import.meta.url), "utf8");
  const es = legal.slice(0, legal.indexOf("const en"));
  assert.match(es, /lista de direcciones permitidas/);
  assert.doesNotMatch(es, /allowlist|lista de fundadores/);
  assert.match(es, /también en LABIF/);
  assert.doesNotMatch(es, /Impact Fund|Latin America Bitcoin/);
  assert.match(es, /casa de cambio \(exchange\)/);
  assert.match(es, /prueba de robot \(captcha\)/);
});
