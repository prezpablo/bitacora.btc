import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

function readJson(name: string) {
  return JSON.parse(readFileSync(new URL(`../content/aprender/${name}`, import.meta.url), "utf8"));
}

function keysOf(value: unknown, prefix = ""): string[] {
  if (Array.isArray(value)) return value.flatMap((item, i) => keysOf(item, `${prefix}[${i}]`));
  if (value && typeof value === "object") {
    return Object.keys(value as object)
      .sort()
      .flatMap((k) => keysOf((value as Record<string, unknown>)[k], prefix ? `${prefix}.${k}` : k));
  }
  return [prefix];
}

test("units U0-U3 keep es/pt/en key parity", () => {
  const es = keysOf(readJson("units-u0-u3.es.json"));
  const pt = keysOf(readJson("units-u0-u3.pt.json"));
  const en = keysOf(readJson("units-u0-u3.en.json"));
  assert.deepEqual(pt, es);
  assert.deepEqual(en, es);
  const pack = readJson("units-u0-u3.es.json");
  assert.equal(pack.u0.questions.length, 6);
  assert.equal(pack.units.flatMap((u: { scenes: unknown[] }) => u.scenes).length, 12);
  const blob = JSON.stringify(pack);
  assert.doesNotMatch(blob, /"xp"|"streak"|"racha"/);
  assert.match(blob, /Latinoamérica/);
  assert.doesNotMatch(blob, /BTC Map oficial|es BTC Map/);
});

test("album cards 1-16 keep trilingual copy, alts and image mapping", () => {
  const album = readJson("album-cards-01-16.json");
  assert.equal(album.cards.length, 16);
  assert.equal(album.cards[0].image, "/repaso/v/02.jpg");
  for (const card of album.cards) {
    for (const lang of ["es", "pt", "en"]) {
      assert.ok(card.copy[lang].title);
      assert.ok(card.copy[lang].phrase);
      assert.equal(card.copy[lang].why.length, 2);
      assert.equal(card.copy[lang].question.options.length, 3);
      assert.ok(card.alt[lang]);
    }
  }
});

test("MythsDeck ships five LATAM myths in es/pt/en", () => {
  const es = readJson("myths-deck.es.json");
  const pt = readJson("myths-deck.pt.json");
  const en = readJson("myths-deck.en.json");
  assert.equal(es.mythsDeck.items.length, 5);
  assert.deepEqual(keysOf(pt), keysOf(es));
  assert.deepEqual(keysOf(en), keysOf(es));
  assert.equal(es.mythsDeck.items[2].verdict, "depende");
});

test("Phase 2 modules keep es/pt/en key parity and Optech source", () => {
  const es = readJson("modulos-nuevos-v2.es.json");
  const pt = readJson("modulos-nuevos-v2.pt.json");
  const en = readJson("modulos-nuevos-v2.en.json");
  assert.deepEqual(keysOf(pt), keysOf(es));
  assert.deepEqual(keysOf(en), keysOf(es));
  assert.equal(es.modules.quantumExposureLab.scenes.length, 2);
  assert.equal(es.modules.lightningChannelLab.scenes.length, 3);
  assert.equal(es.modules.walletSim.onchainPresets.length, 3);
  assert.equal(es.modules.walletSim.lightningInvoices.length, 4);
  assert.equal(pt.modules.walletSim.lightningInvoices.length, 4);
  assert.equal(en.modules.walletSim.lightningInvoices.length, 4);
  assert.equal(es.modules.walletSim.lightningInvoices[3].label, "Compra grande (ejemplo)");
  assert.equal(pt.modules.walletSim.lightningInvoices[3].label, "Compra grande (exemplo)");
  assert.equal(en.modules.walletSim.lightningInvoices[3].label, "Big purchase (example)");
  assert.equal(es.modules.walletSim.lightningInvoices[3].sats, 60000);
  assert.match(es.modules.walletSim.lightningInvoices[3].invoice, /ejemplo/);
  assert.match(es.modules.walletSim.lightningInvoices[3].invoice, /simulado/);
  assert.equal(es.modules.walletSim.verificationQuestions.length, 2);
  assert.equal(es.modules.walletSim.initialBalancesSats.onchain, 250000);
  assert.equal(es.modules.walletSim.initialBalancesSats.lightning, 80000);
  assert.equal(es.modules.walletSim.currencyConversion.livePriceApi, false);
  assert.equal(es.modules.walletSim.currencyConversion.defaultCurrency, "UYU");
  assert.equal(pt.modules.walletSim.currencyConversion.defaultCurrency, "UYU");
  assert.equal(en.modules.walletSim.currencyConversion.defaultCurrency, "UYU");
  assert.deepEqual(
    es.modules.walletSim.currencyConversion.currencies.map((c: { id: string; illustrativePerBtc: number }) => [c.id, c.illustrativePerBtc]),
    [
      ["USD", 50000],
      ["UYU", 2000000],
      ["ARS", 80000000],
      ["BRL", 280000],
      ["MXN", 1000000],
      ["CLP", 50000000],
      ["COP", 170000000],
    ],
  );
  const copy = readFileSync(new URL("../content/aprender/copy.ts", import.meta.url), "utf8");
  assert.match(copy, /Tasa de ejemplo: hoy no pudimos obtener la cotización del día/);
  assert.match(copy, /Taxa de exemplo: hoje não conseguimos obter a cotação do dia/);
  assert.match(copy, /Example rate: we could not get today's quote/);
  assert.match(copy, /Cotización de referencia aproximada del \{fecha\}/);
  assert.match(copy, /Cotação de referência aproximada de \{fecha\}/);
  assert.match(copy, /Approximate reference quote from \{fecha\}/);
  assert.deepEqual(
    es.modules.walletSim.currencyConversion.currencies.map((c: { id: string }) => c.id),
    ["USD", "UYU", "ARS", "BRL", "MXN", "CLP", "COP"],
  );
  assert.equal(es.sources[0], "https://bitcoinops.org/en/topics/quantum-resistance/");
  const blob = JSON.stringify(es);
  assert.match(blob, /Datos de ejemplo/);
  assert.doesNotMatch(blob, /BTC Map oficial|es BTC Map/);
  assert.equal(
    es.modules.quantumExposureLab.scenes[0].options[1].why,
    "Si ya gastaste desde una dirección, su llave pública quedó visible; volver a recibir ahí deja más expuestos los fondos nuevos y además daña tu privacidad.",
  );
  assert.match(pt.modules.quantumExposureLab.scenes[0].options[1].why, /privacidade/);
  assert.match(en.modules.quantumExposureLab.scenes[0].options[1].why, /harms your privacy/);
  assert.equal(es.modules.walletSim.noLiquidityCase.label, "Caso de ejemplo: el pago no encuentra camino");
  assert.equal(pt.modules.walletSim.noLiquidityCase.label, "Caso de exemplo: o pagamento não encontra caminho");
  assert.equal(en.modules.walletSim.noLiquidityCase.label, "Example case: the payment can't find a way through");
  assert.doesNotMatch(JSON.stringify(es) + JSON.stringify(pt) + JSON.stringify(en), /Caso real|Real case/);
});

test("example-data seals exist in es, pt and en", () => {
  const es = readFileSync(new URL("../../public/aprender/sellos/sello-datos-ejemplo.svg", import.meta.url), "utf8");
  const pt = readFileSync(new URL("../../public/aprender/sellos/sello-datos-ejemplo-pt.svg", import.meta.url), "utf8");
  const en = readFileSync(new URL("../../public/aprender/sellos/sello-datos-ejemplo-en.svg", import.meta.url), "utf8");
  assert.match(es, /Datos de ejemplo/);
  assert.match(pt, /Dados de exemplo/);
  assert.match(pt, /Nunca digite sua frase real/);
  assert.match(en, /Example data/);
  assert.match(en, /Never enter your real phrase/);
});

test("example notice and illustrative rate line stay in es, pt and en", () => {
  const copy = readFileSync(new URL("../content/aprender/copy.ts", import.meta.url), "utf8");
  assert.match(copy, /Datos de ejemplo/);
  assert.match(copy, /Dados de exemplo/);
  assert.match(copy, /Example data/);
  assert.match(copy, /no es cotización de mercado/);
  assert.match(copy, /não é cotação de mercado/);
  assert.match(copy, /not a market quote/);
});

test("Phase 1 workbench keeps the original fictional-example notice", () => {
  const es = readFileSync(new URL("../content/aprender/units-u0-u3.es.json", import.meta.url), "utf8");
  const pt = readFileSync(new URL("../content/aprender/units-u0-u3.pt.json", import.meta.url), "utf8");
  const en = readFileSync(new URL("../content/aprender/units-u0-u3.en.json", import.meta.url), "utf8");
  assert.match(es, /Todos los ejemplos de este taller son ficticios/);
  assert.match(pt, /Todos os exemplos desta oficina são fictícios/);
  assert.match(en, /All examples in this workshop are fictional/);
});

test("quantum comparison cards use the corrected es/pt/en copy", () => {
  const copy = readFileSync(new URL("../content/aprender/copy.ts", import.meta.url), "utf8");
  assert.match(copy, /Dirección nueva, sin gastar todavía/);
  assert.match(copy, /Dirección desde la que ya gastaste/);
  assert.match(copy, /Endereço novo, ainda sem gastar/);
  assert.match(copy, /Endereço do qual você já gastou/);
  assert.match(copy, /Fresh address, not yet spent/);
  assert.match(copy, /Address you already spent from/);
});

test("workbench effects stay neutral before verify in es pt en", () => {
  for (const lang of ["es", "pt", "en"]) {
    const blob = readFileSync(new URL(`../content/aprender/units-u0-u3.${lang}.json`, import.meta.url), "utf8");
    assert.doesNotMatch(blob, /"effect": "(Incorrecto|Incorreto|Incorrect|Error frecuente|Erro comum|Common myth):/);
  }
  const es = readJson("units-u0-u3.es.json");
  const effects = es.units.flatMap((unit: { scenes: { interactive: { options?: { effect: string }[] } }[] }) =>
    unit.scenes.flatMap((scene) => scene.interactive.options?.map((opt) => opt.effect) ?? []),
  );
  assert.ok(effects.includes("El protocolo mantiene el techo de 21 millones sin cambios."));
  assert.ok(effects.includes("Quien tiene las llaves controla el acceso."));
});

test("album lead and later-card labels no longer say Phase 2", () => {
  const copy = readFileSync(new URL("../content/aprender/copy.ts", import.meta.url), "utf8");
  assert.match(copy, /Las cartas 17 a 21 llegan más adelante/);
  assert.match(copy, /As cartas 17 a 21 chegam mais adiante/);
  assert.match(copy, /Cards 17 to 21 come later/);
  assert.match(copy, /phase2: "Más adelante"/);
  assert.match(copy, /phase2: "Mais adiante"/);
  assert.match(copy, /phase2: "Coming later"/);
  const album = readJson("album-cards-01-16.json");
  assert.equal(album.cards.find((card: { id: string }) => card.id === "c13").milestone.label.es, "U2 completa (sus 4 escenas)");
  assert.equal(album.cards.find((card: { id: string }) => card.id === "c16").milestone.label.es, "U3 completa (sus 4 escenas)");
});

test("quantum scene 1 opens in plain language in es pt en", () => {
  const es = readJson("modulos-nuevos-v2.es.json");
  const pt = readJson("modulos-nuevos-v2.pt.json");
  const en = readJson("modulos-nuevos-v2.en.json");
  assert.match(es.modules.quantumExposureLab.scenes[0].calmIntro, /empiezan con bc1q/);
  assert.match(es.modules.quantumExposureLab.scenes[0].calmIntro, /huella \(un hash\)/);
  assert.doesNotMatch(es.modules.quantumExposureLab.scenes[0].calmIntro, /P2WPKH|P2TR|P2PK|Shor|Grover|ECDSA|Schnorr/);
  assert.equal(es.modules.quantumExposureLab.scenes[0].options[0].label, "Usar una dirección nueva cada vez que recibís fondos");
  assert.match(pt.modules.quantumExposureLab.scenes[0].calmIntro, /começam com bc1q/);
  assert.doesNotMatch(pt.modules.quantumExposureLab.scenes[0].calmIntro, /P2WPKH|P2TR|P2PK/);
  assert.match(en.modules.quantumExposureLab.scenes[0].calmIntro, /start with bc1q/);
  assert.doesNotMatch(en.modules.quantumExposureLab.scenes[0].calmIntro, /P2WPKH|P2TR|P2PK/);
  assert.equal(
    es.modules.lightningChannelLab.scenes[2].title,
    "Cómo viaja un pago y qué pasa si no encuentra camino",
  );
  const lightningVisible = JSON.stringify(es.modules.lightningChannelLab.scenes).replaceAll("ln-s2-liquidez", "");
  assert.doesNotMatch(lightningVisible, /HTLC|liquidez|Liquidez/);
  const copy = readFileSync(new URL("../content/aprender/copy.ts", import.meta.url), "utf8");
  assert.match(copy, /empiezan con bc1p \(Taproot\)/);
  assert.doesNotMatch(copy, /P2TR|P2PK|P2WPKH/);
});

test("Aprender copy keeps es/pt/en keys for the new notebook and check strings", () => {
  const copy = readFileSync(new URL("../content/aprender/copy.ts", import.meta.url), "utf8");
  for (const key of [
    "findingsEmpty",
    "techDocsLink",
    "deepDiveTitle",
    "nextScene",
    "cardUnlocked",
    "u1Passed",
    "u1Almost",
    "u1Retry",
  ]) {
    const hits = copy.match(new RegExp(`${key}:`, "g")) ?? [];
    assert.equal(hits.length, 4, key);
  }
  assert.match(copy, /Textos técnicos en el repositorio/);
  assert.match(copy, /Textos técnicos no repositório/);
  assert.match(copy, /Technical texts in the repository/);
  assert.match(copy, /Para profundizar/);
  assert.match(copy, /Para se aprofundar/);
  assert.match(copy, /Go deeper/);
  assert.match(copy, /Se abre en GitHub, en una pestaña nueva/);
  assert.match(copy, /Abre no GitHub, em uma nova aba/);
  assert.match(copy, /Opens on GitHub in a new tab/);
  assert.match(copy, /Repasá estas escenas y volvé a intentar/);
  assert.match(copy, /Revise estas cenas e tente de novo/);
  assert.match(copy, /Review these scenes and try again/);
});

test("onboarding screen 4 copy is live OpenTimestamps wording in es pt en", () => {
  const copy = readFileSync(new URL("../content/aprender/copy.ts", import.meta.url), "utf8");
  const view = readFileSync(new URL("../components/aprender/hash-onboarding.tsx", import.meta.url), "utf8");
  assert.match(
    copy,
    /Si querés, podés sellar tu certificado de Aprender con OpenTimestamps\. Eso deja en Bitcoin una prueba pública de que tu certificado existía en esa fecha\. Solo se envía una huella \(hash\), que no permite leer tus respuestas ni incluye tu apodo\. Es opcional y te pedimos permiso antes de enviar nada\. Tu progreso sigue guardado solo en tu navegador\./,
  );
  assert.match(
    copy,
    /Se quiser, você pode selar o seu certificado do Aprender com o OpenTimestamps\. Isso deixa no Bitcoin uma prova pública de que o seu certificado existia naquela data\. Só é enviada uma impressão \(hash\), que não permite ler as suas respostas nem inclui o seu apelido\. É opcional e pedimos a sua permissão antes de enviar qualquer coisa\. O seu progresso continua guardado só no seu navegador\./,
  );
  assert.match(
    copy,
    /If you want, you can seal your Aprender certificate with OpenTimestamps\. That leaves a public proof on Bitcoin that your certificate existed on that date\. Only a fingerprint \(hash\) is sent, which does not let anyone read your answers and does not include your nickname\. It is optional and we ask for your permission before sending anything\. Your progress is still saved only in your browser\./,
  );
  assert.doesNotMatch(copy, /Todavía no está activo/);
  assert.doesNotMatch(copy, /Ainda não está ativo/);
  assert.doesNotMatch(copy, /It is not active yet/);
  assert.doesNotMatch(copy, /title: "Fase futura"/);
  assert.doesNotMatch(copy, /title: "Future phase"/);
  assert.match(copy, /title: "Sello de tiempo"/);
  assert.match(copy, /title: "Selo de tempo"/);
  assert.match(copy, /title: "Timestamp"/);
  assert.match(view, /step === 3 \? tCopy\(lang, "otsFuture"\) : screen\.body/);
  assert.equal((view.match(/tCopy\(lang, "otsFuture"\)/g) ?? []).length, 1);
  assert.match(view, /screen\.title/);
});

test("legal cookies table lists bitacora-aprender-v1 in es pt en", () => {
  const legal = readFileSync(new URL("./legal-eu.ts", import.meta.url), "utf8");
  assert.match(legal, /\["bitacora-aprender-v1", "localStorage", "Progreso de Aprender y del álbum, y el valor aleatorio de tu certificado y la fecha en que pediste el sello si los generás/);
  assert.match(legal, /\["bitacora-aprender-v1", "localStorage", "Learn progress and album state, plus your certificate’s random value and the date you requested the timestamp if you generate them/);
  assert.match(legal, /\["bitacora-aprender-v1", "localStorage", "Progresso de Aprender e do álbum, e o valor aleatório do seu certificado e a data em que você pediu o selo se você os gerar/);
});
