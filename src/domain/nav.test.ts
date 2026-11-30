import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { COMMUNITY_HUB, FOOTER_COMMUNITY, FOOTER_LEGAL, FOOTER_PROJECT, LEARN_HUB, LEARN_SECTION_IDS, LEGAL_NAV, MARKET_HUB, PRIMARY_NAV, TELEGRAM_COMMUNITY, UTILITY_NAV, hubChipOn, internalHash, learnChipId, learnSectionInPort, navUnderline, sectionInPort, sectorOf, spyOf } from "./nav.ts";

test("D-NAV-01 primary bar is four destinations", () => {
  assert.deepEqual(
    PRIMARY_NAV.map((n) => n.id),
    ["mapa", "aprender", "comunidad", "mercado"],
  );
});

test("D-NAV-02 Aprender hashes to the hub, not a inner block", () => {
  assert.equal(PRIMARY_NAV.find((n) => n.id === "aprender")?.hash, "aprender");
  assert.deepEqual(
    LEARN_HUB.map((n) => n.hash),
    ["conciencia", "historia", "minado", "pulso", "repaso"],
  );
});

test("D-NAV-01 utilities live in the footer, not the bar", () => {
  assert.deepEqual(
    UTILITY_NAV.map((n) => n.id),
    ["hacia", "contacto"],
  );
  assert.ok(!UTILITY_NAV.some((n) => n.id === "privacidad"));
  assert.ok(!PRIMARY_NAV.some((n) => n.id === "hacia" || n.id === "privacidad"));
});

test("legal page keeps privacy and contact", () => {
  assert.deepEqual(
    LEGAL_NAV.map((n) => n.hash),
    ["privacidad", "contacto"],
  );
});

test("D-NAV-03 Red is inside Mercado, not a primary destination", () => {
  assert.deepEqual(
    MARKET_HUB.map((n) => n.hash),
    ["mercado", "red"],
  );
  assert.ok(!PRIMARY_NAV.some((n) => n.id === "red"));
});

test("community hub is anuncios, eventos, experiencias, feed", () => {
  assert.deepEqual(
    COMMUNITY_HUB.map((n) => n.hash),
    ["anuncios", "eventos", "experiencias", "feed"],
  );
  assert.ok(!PRIMARY_NAV.some((n) => n.id === "experiencias"));
});

test("D-NAV-04 Sumate is not a nav destination", () => {
  assert.ok(!PRIMARY_NAV.some((n) => n.id === "sumate" || n.id === "join"));
  assert.ok(!UTILITY_NAV.some((n) => n.id === "sumate"));
});

test("D-CTA donate is pie #aportes, not Sumate and not the bar", () => {
  assert.ok(!PRIMARY_NAV.some((n) => n.id === "aportes"));
  assert.ok(!UTILITY_NAV.some((n) => n.id === "aportes"));
  assert.equal(sectorOf("aportes"), "pie");
});

test("desk sectors: Mapa+Aprender share llegar; comunidad and mercado are own rooms; pie is footer hashes", () => {
  assert.equal(sectorOf(""), "llegar");
  assert.equal(sectorOf("mapa"), "llegar");
  assert.equal(sectorOf("aprender"), "llegar");
  assert.equal(sectorOf("pulso"), "llegar");
  assert.equal(sectorOf("minado"), "llegar");
  assert.equal(sectorOf("comunidad"), "comunidad");
  assert.equal(sectorOf("anuncios"), "comunidad");
  assert.equal(sectorOf("eventos"), "comunidad");
  assert.equal(sectorOf("experiencias"), "comunidad");
  assert.equal(sectorOf("feed"), "comunidad");
  assert.equal(sectorOf("mercado"), "mercado");
  assert.equal(sectorOf("red"), "mercado");
  assert.equal(sectorOf("roadmap"), "pie");
  assert.equal(sectorOf("contacto"), "pie");
  assert.equal(spyOf("historia"), "aprender");
  assert.equal(spyOf("minado"), "aprender");
  assert.equal(spyOf("red"), "mercado");
  assert.equal(spyOf("roadmap"), "");
});

test("footer Telegram joins Consciencia Bitcoin", () => {
  assert.equal(TELEGRAM_COMMUNITY, "https://t.me/+hdBuy78MUuZiYjhh");
  assert.ok(!PRIMARY_NAV.some((n) => n.id === "telegram"));
});

test("footer groups project, community and legal", () => {
  assert.deepEqual([...FOOTER_PROJECT], ["mapa", "hacia", "datos", "soberania"]);
  assert.deepEqual([...FOOTER_COMMUNITY], ["contacto", "telegram", "aportes"]);
  assert.deepEqual([...FOOTER_LEGAL], ["aviso", "privacidad", "cookies", "accesibilidad", "terminos"]);
});

test("Aprender chip: un solo foco, y la sala sigue siendo llegar", () => {
  const learn = LEARN_HUB.map((n) => n.hash);
  const lit = (hash: string) => learn.filter((id) => hubChipOn(hash, id, "conciencia", "aprender"));

  for (const id of learn) {
    assert.equal(sectorOf(id), "llegar", id);
    assert.equal(spyOf(id), "aprender", id);
    assert.deepEqual(lit(id), [id]);
  }

  assert.equal(sectorOf("aprender"), "llegar");
  assert.equal(spyOf("aprender"), "aprender");
  assert.deepEqual(lit("aprender"), ["conciencia"]);
  assert.deepEqual(lit(""), ["conciencia"]);
  assert.deepEqual(lit("#historia"), ["historia"]);

  assert.equal(sectorOf("repaso"), "llegar");
  assert.equal(spyOf("repaso"), "aprender");
  assert.deepEqual(lit("repaso"), ["repaso"]);

  for (const outside of ["mapa", "comunidad", "anuncios", "eventos", "experiencias", "feed", "mercado", "red", "roadmap", "contacto"]) {
    assert.deepEqual(lit(outside), [], outside);
  }

  for (const hash of ["", "aprender", "conciencia", "historia", "minado", "pulso", "mapa", "comunidad", "mercado", "repaso"]) {
    assert.ok(lit(hash).length <= 1, hash);
  }
});

test("every Aprender tab underlines Aprender and lights its own chip", () => {
  const chips = LEARN_HUB.map((item) => item.hash);
  const lit = (hash: string) => chips.filter((id) => hubChipOn(hash, id, "conciencia", "aprender"));
  for (const id of ["conciencia", "historia", "minado", "pulso", "repaso", "aprender", "faq-seo"]) {
    assert.equal(navUnderline(id), "aprender", id);
    assert.equal(spyOf(id), "aprender", id);
  }
  for (const id of ["conciencia", "historia", "minado", "pulso", "repaso"]) {
    assert.deepEqual(lit(learnChipId(id)), [id], id);
  }
  assert.deepEqual(lit(learnChipId("faq-seo")), ["conciencia"]);
  const port = 120;
  assert.equal(
    learnSectionInPort(
      [
        { id: "pulso", top: -500, bottom: 40 },
        { id: "repaso", top: 140, bottom: 900 },
      ],
      port,
    ),
    "repaso",
  );
  assert.equal(
    learnSectionInPort(
      [
        { id: "conciencia", top: -800, bottom: 40 },
        { id: "pulso", top: 150, bottom: 980 },
      ],
      port,
    ),
    "pulso",
  );
  assert.equal(
    learnSectionInPort(
      [
        { id: "historia", top: -600, bottom: 30 },
        { id: "minado", top: 130, bottom: 700 },
      ],
      port,
    ),
    "minado",
  );
  assert.equal(learnSectionInPort([{ id: "conciencia", top: 900, bottom: 2000 }], port), "");
  assert.ok(LEARN_SECTION_IDS.includes("repaso"));
  const hub = readFileSync(new URL("../components/dashboard/hub-index.tsx", import.meta.url), "utf8");
  const header = readFileSync(new URL("../components/site-header.tsx", import.meta.url), "utf8");
  assert.match(hub, /learnSectionInPort/);
  assert.match(header, /learnSectionInPort/);
});

test("#historia underlines Aprender, not Mapa", () => {
  assert.equal(navUnderline("historia"), "aprender");
  assert.equal(navUnderline("#historia"), "aprender");
  assert.equal(navUnderline("conciencia"), "aprender");
  assert.equal(navUnderline("pulso"), "aprender");
  assert.equal(navUnderline("repaso"), "aprender");
  assert.equal(navUnderline(""), "mapa");
  assert.equal(navUnderline("mapa"), "mapa");
  assert.equal(
    sectionInPort(
      [
        { id: "mapa", top: 160, bottom: 880 },
        { id: "conciencia", top: 900, bottom: 2400 },
      ],
      160,
    ),
    "mapa",
  );
  assert.equal(
    spyOf(
      sectionInPort(
        [
          { id: "mapa", top: -640, bottom: 80 },
          { id: "conciencia", top: 170, bottom: 1800 },
        ],
        160,
      ),
    ),
    "aprender",
  );
  const header = readFileSync(new URL("../components/site-header.tsx", import.meta.url), "utf8");
  assert.match(header, /navUnderline\(/);
  assert.match(header, /scroll-free/);
  assert.match(header, /data-on=/);
  const chips = readFileSync(new URL("../components/dashboard/hub-index.tsx", import.meta.url), "utf8");
  assert.match(chips, /sticky top-0/);
  assert.doesNotMatch(chips, /sm:sticky/);
});

test("an external # link is not an internal anchor", () => {
  const here = { origin: "https://bitacorabtc.org", pathname: "/" };
  assert.equal(internalHash("#comunidad", here), "comunidad");
  assert.equal(internalHash("https://bitacorabtc.org/#aprender", here), "aprender");
  assert.equal(internalHash("https://sovereign-conference.com/#program", here), "");
  assert.equal(internalHash("https://sovereign-conference.com/es/#program", here), "");
  assert.equal(internalHash("https://www.satlantis.io/embed/events/1002890/tickets", here), "");
});
