import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import {
  COMMUNITY_HUB,
  FOOTER_COMMUNITY,
  FOOTER_COMMUNITY_LINKS,
  FOOTER_LEGAL,
  FOOTER_PROJECT,
  FOOTER_PROJECT_LINKS,
  HUB_ROOM_SELECTOR,
  LANGUAGES,
  LEARN_HUB,
  LEARN_SECTION_IDS,
  LEGAL_NAV,
  MARKET_HUB,
  OLD_HASH_MAP,
  PRIMARY_NAV,
  ROOMS,
  SPY_SECTION_IDS,
  TELEGRAM_COMMUNITY,
  UTILITY_NAV,
  hashLocation,
  hashesOfSector,
  hubChipOn,
  internalHash,
  learnChipId,
  learnSectionInPort,
  navLabel,
  navUnderline,
  navUnderlineForLocation,
  roomHub,
  sectionInPort,
  sectionLabel,
  deskSectorBootScript,
  sectorOf,
  spyOf,
} from "./nav.ts";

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

test("D-CTA donate is #aportes in Comunidad, not Sumate and not the bar", () => {
  assert.ok(!PRIMARY_NAV.some((n) => n.id === "aportes"));
  assert.ok(!UTILITY_NAV.some((n) => n.id === "aportes"));
  assert.equal(sectorOf("aportes"), "comunidad");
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
  assert.equal(sectorOf("roadmap"), "llegar");
  assert.equal(sectorOf("soberania"), "llegar");
  assert.equal(sectorOf("contacto"), "comunidad");
  assert.equal(sectorOf("datos"), "pie");
  assert.equal(spyOf("historia"), "aprender");
  assert.equal(spyOf("minado"), "aprender");
  assert.equal(spyOf("red"), "mercado");
  assert.equal(spyOf("roadmap"), "aprender");
  assert.equal(spyOf("soberania"), "aprender");
  assert.equal(spyOf("contacto"), "comunidad");
  assert.equal(spyOf("aportes"), "comunidad");
  assert.equal(spyOf("datos"), "");
});

test("desk boot script marks the room before paint", () => {
  const src = deskSectorBootScript();
  assert.match(src, /data-desk/);
  assert.match(src, /location\.hash/);
  assert.match(src, /"aprender":"llegar"/);
  assert.match(src, /"minado":"llegar"/);
  assert.match(src, /"comunidad":"comunidad"/);
  assert.match(src, /"contacto":"comunidad"/);
  assert.match(src, /"soberania":"llegar"/);
  assert.match(src, /"datos":"pie"/);
});

test("footer Telegram joins Consciencia Bitcoin", () => {
  assert.equal(TELEGRAM_COMMUNITY, "https://t.me/+hdBuy78MUuZiYjhh");
  assert.ok(!PRIMARY_NAV.some((n) => n.id === "telegram"));
});

test("footer groups project, community and legal", () => {
  assert.deepEqual([...FOOTER_PROJECT], ["mapa", "hacia", "datos", "soberania"]);
  assert.deepEqual([...FOOTER_COMMUNITY], ["contacto", "telegram", "aportes"]);
  assert.deepEqual(
    [...FOOTER_LEGAL],
    ["aviso", "privacidad", "cookies", "accesibilidad", "terminos"],
  );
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

  for (const outside of [
    "mapa",
    "comunidad",
    "anuncios",
    "eventos",
    "experiencias",
    "feed",
    "mercado",
    "red",
    "roadmap",
    "contacto",
  ]) {
    assert.deepEqual(lit(outside), [], outside);
  }

  for (const hash of [
    "",
    "aprender",
    "conciencia",
    "historia",
    "minado",
    "pulso",
    "mapa",
    "comunidad",
    "mercado",
    "repaso",
  ]) {
    assert.ok(lit(hash).length <= 1, hash);
  }
});

test("every Aprender tab underlines Aprender and lights its own chip", () => {
  const chips = LEARN_HUB.map((item) => item.hash);
  const lit = (hash: string) => chips.filter((id) => hubChipOn(hash, id, "conciencia", "aprender"));
  for (const id of ["cuaderno", "conciencia", "historia", "minado", "pulso", "repaso", "aprender", "faq-seo"]) {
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
  const hub = readFileSync(
    new URL("../components/dashboard/hub-index.tsx", import.meta.url),
    "utf8",
  );
  const header = readFileSync(new URL("../components/site-header.tsx", import.meta.url), "utf8");
  assert.match(hub, /learnSectionInPort/);
  assert.match(header, /SPY_SECTION_IDS/);
  assert.match(header, /sectionInPort/);
  assert.doesNotMatch(header, /spyOf\(hashId\) === "aprender"/);
});

test("?aprender= underlines Aprender even when the hash is empty", () => {
  // El subrayado viejo solo mira el hash: sin hash queda Mapa.
  assert.equal(navUnderline(""), "mapa");
  // En un área corta el spy puede cruzar Comunidad; la URL de Aprender manda.
  assert.equal(
    spyOf(
      sectionInPort(
        [
          { id: "aprender", top: 130, bottom: 228 },
          { id: "comunidad", top: 253, bottom: 4461 },
        ],
        118,
      ),
    ),
    "comunidad",
  );
  assert.equal(navUnderlineForLocation("", "?aprender=lecturas&paso=2"), "aprender");
  assert.equal(navUnderlineForLocation("", "aprender=laboratorio&paso=2"), "aprender");
  assert.equal(navUnderlineForLocation("", "?aprender=cuaderno&paso=1"), "aprender");
  assert.equal(navUnderlineForLocation("", "?aprender=laboratorio"), "aprender");
  assert.equal(navUnderlineForLocation("", "?lang=es"), "mapa");
  assert.equal(navUnderlineForLocation("#historia", ""), "aprender");
  assert.equal(
    spyOf(
      sectionInPort(
        [
          { id: "mapa", top: -690, bottom: 70 },
          { id: "aprender", top: 96, bottom: 3284 },
        ],
        118,
      ),
    ),
    "aprender",
  );
  const header = readFileSync(new URL("../components/site-header.tsx", import.meta.url), "utf8");
  assert.match(header, /navUnderlineForLocation/);
});

test("#historia underlines Aprender, not Mapa", () => {
  assert.equal(navUnderline("historia"), "aprender");
  assert.equal(navUnderline("#historia"), "aprender");
  assert.equal(navUnderline("conciencia"), "aprender");
  assert.equal(navUnderline("pulso"), "aprender");
  assert.equal(navUnderline("repaso"), "aprender");
  assert.equal(navUnderline("roadmap"), "aprender");
  assert.equal(navUnderline("soberania"), "aprender");
  assert.equal(navUnderline("contacto"), "comunidad");
  assert.equal(navUnderline("aportes"), "comunidad");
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
  assert.equal(
    spyOf(
      sectionInPort(
        [
          { id: "repaso", top: -400, bottom: 40 },
          { id: "comunidad", top: 170, bottom: 1800 },
        ],
        160,
      ),
    ),
    "comunidad",
  );
  assert.equal(
    spyOf(
      sectionInPort(
        [
          { id: "feed", top: -500, bottom: 20 },
          { id: "mercado", top: 180, bottom: 1600 },
        ],
        160,
      ),
    ),
    "mercado",
  );
  const header = readFileSync(new URL("../components/site-header.tsx", import.meta.url), "utf8");
  assert.match(header, /navUnderline\(/);
  assert.match(header, /scroll-free/);
  assert.match(header, /data-on=/);
  const chips = readFileSync(
    new URL("../components/dashboard/hub-index.tsx", import.meta.url),
    "utf8",
  );
  assert.match(chips, /sticky top-0/);
  assert.doesNotMatch(chips, /sm:sticky/);
});

test("derived rooms match the lists they replace", () => {
  assert.deepEqual(PRIMARY_NAV, [
    { id: "mapa", hash: "mapa" },
    { id: "aprender", hash: "aprender" },
    { id: "comunidad", hash: "comunidad" },
    { id: "mercado", hash: "mercado" },
  ]);
  assert.deepEqual(LEARN_HUB, [
    { id: "conciencia", hash: "conciencia" },
    { id: "historia", hash: "historia" },
    { id: "minado", hash: "minado" },
    { id: "pulso", hash: "pulso" },
    { id: "repaso", hash: "repaso" },
  ]);
  assert.deepEqual(COMMUNITY_HUB, [
    { id: "anuncios", hash: "anuncios" },
    { id: "eventos", hash: "eventos" },
    { id: "experiencias", hash: "experiencias" },
    { id: "feed", hash: "feed" },
  ]);
  assert.deepEqual(MARKET_HUB, [
    { id: "mercado", hash: "mercado" },
    { id: "red", hash: "red" },
  ]);
  assert.deepEqual(
    [...LEARN_SECTION_IDS],
    ["cuaderno", "conciencia", "faq-seo", "historia", "minado", "pulso", "repaso", "roadmap", "soberania"],
  );
  assert.deepEqual(
    [...SPY_SECTION_IDS],
    [
      "mapa",
      "aprender",
      "cuaderno",
      "conciencia",
      "faq-seo",
      "historia",
      "minado",
      "pulso",
      "repaso",
      "roadmap",
      "soberania",
      "comunidad",
      "anuncios",
      "eventos",
      "experiencias",
      "feed",
      "contacto",
      "aportes",
      "mercado",
      "red",
    ],
  );
  assert.deepEqual(
    UTILITY_NAV.map((item) => ({ id: item.id, hash: item.hash })),
    [
      { id: "hacia", hash: "roadmap" },
      { id: "contacto", hash: "contacto" },
    ],
  );
  assert.deepEqual(
    LEGAL_NAV.map((item) => ({ id: item.id, hash: item.hash })),
    [
      { id: "privacidad", hash: "privacidad" },
      { id: "contacto", hash: "contacto" },
    ],
  );
  assert.deepEqual([...FOOTER_PROJECT], ["mapa", "hacia", "datos", "soberania"]);
  assert.deepEqual([...FOOTER_COMMUNITY], ["contacto", "telegram", "aportes"]);
  assert.deepEqual(
    [...FOOTER_LEGAL],
    ["aviso", "privacidad", "cookies", "accesibilidad", "terminos"],
  );
  assert.equal(HUB_ROOM_SELECTOR, "#aprender, #comunidad, #mercado");

  const prevSectors = {
    llegar: [
      "",
      "mapa",
      "aprender",
      "cuaderno",
      "conciencia",
      "historia",
      "pulso",
      "minado",
      "repaso",
      "faq-seo",
      "roadmap",
      "soberania",
    ],
    comunidad: ["comunidad", "anuncios", "eventos", "experiencias", "feed", "contacto", "aportes"],
    mercado: ["mercado", "red"],
  };
  for (const sector of ["llegar", "comunidad", "mercado"] as const) {
    assert.deepEqual([...hashesOfSector(sector)].sort(), [...prevSectors[sector]].sort(), sector);
  }

  const prevNav: Record<string, string> = {
    mapa: "navMapa",
    aprender: "navAprender",
    comunidad: "navComunidad",
    mercado: "navMercado",
    hacia: "navHacia",
    contacto: "navContacto",
    privacidad: "navShortLegal",
  };
  const prevChips: Record<string, string> = {
    conciencia: "learnWhat",
    historia: "navHistoria",
    minado: "learnMine",
    pulso: "learnToday",
    repaso: "learnReview",
    anuncios: "hubAds",
    eventos: "hubEvents",
    experiencias: "hubExperiences",
    feed: "hubFeed",
    mercado: "mercadoTitle",
    red: "redTitle",
  };
  for (const [id, key] of Object.entries(prevNav)) assert.equal(navLabel(id), key, id);
  for (const [id, key] of Object.entries(prevChips)) assert.equal(sectionLabel(id), key, id);

  assert.deepEqual(roomHub("aprender"), {
    kicker: "navAprender",
    fallbackHash: "conciencia",
    parentHash: "aprender",
  });
  assert.deepEqual(roomHub("comunidad"), {
    kicker: "navComunidad",
    fallbackHash: "anuncios",
    parentHash: "comunidad",
  });
  assert.deepEqual(roomHub("mercado"), { kicker: "navMercado", fallbackHash: "mercado" });

  assert.deepEqual(
    LANGUAGES.map((lang) => ({ id: lang.id, label: lang.label, short: lang.short })),
    [
      { id: "es", label: "Español", short: "ES" },
      { id: "pt", label: "Português", short: "PT" },
      { id: "en", label: "English", short: "EN" },
    ],
  );
  for (const room of ROOMS) assert.equal(room.route, null, room.id);

  assert.deepEqual(OLD_HASH_MAP, {
    mapa: { room: "mapa", section: null },
    aprender: { room: "aprender", section: null },
    cuaderno: { room: "aprender", section: "cuaderno" },
    conciencia: { room: "aprender", section: "conciencia" },
    "faq-seo": { room: "aprender", section: "faq-seo" },
    historia: { room: "aprender", section: "historia" },
    minado: { room: "aprender", section: "minado" },
    pulso: { room: "aprender", section: "pulso" },
    repaso: { room: "aprender", section: "repaso" },
    comunidad: { room: "comunidad", section: null },
    anuncios: { room: "comunidad", section: "anuncios" },
    eventos: { room: "comunidad", section: "eventos" },
    experiencias: { room: "comunidad", section: "experiencias" },
    feed: { room: "comunidad", section: "feed" },
    mercado: { room: "mercado", section: null },
    red: { room: "mercado", section: "red" },
    roadmap: { room: "aprender", section: "roadmap" },
    datos: { room: null, section: "datos" },
    soberania: {
      room: "aprender",
      section: "soberania",
      proposal: { room: "aprender", under: "roadmap" },
    },
    contacto: { room: "comunidad", section: "contacto" },
    aportes: { room: "comunidad", section: "aportes" },
  });
  assert.equal(hashLocation("#hacia-donde-vamos"), null);
  assert.equal(hashLocation("#contribui"), null);
  assert.deepEqual(hashLocation("#roadmap"), { room: "aprender", section: "roadmap" });
  assert.deepEqual(hashLocation("#aportes"), { room: "comunidad", section: "aportes" });
  assert.deepEqual(hashLocation("#datos"), { room: null, section: "datos" });
  assert.deepEqual(hashLocation("#soberania"), {
    room: "aprender",
    section: "soberania",
    proposal: { room: "aprender", under: "roadmap" },
  });
  assert.deepEqual(hashLocation("#contacto"), { room: "comunidad", section: "contacto" });
  assert.deepEqual(hashLocation("#red"), { room: "mercado", section: "red" });

  assert.deepEqual(
    FOOTER_PROJECT_LINKS.map((link) => ({
      id: link.id,
      href: link.href,
      label: link.label,
      short: link.short ?? null,
    })),
    [
      { id: "mapa", href: "/#mapa", label: "navMapa", short: null },
      { id: "hacia", href: "/#roadmap", label: "navHacia", short: "footerHaciaShort" },
      { id: "datos", href: "/#datos", label: "footerDatos", short: null },
      { id: "soberania", href: "/#soberania", label: "sovTitle", short: null },
    ],
  );
  assert.deepEqual(
    FOOTER_COMMUNITY_LINKS.map((link) => ({
      id: link.id,
      href: link.href,
      label: link.label,
      short: link.short ?? null,
      external: link.external ?? false,
    })),
    [
      { id: "contacto", href: "/#contacto", label: "navContacto", short: null, external: false },
      {
        id: "telegram",
        href: "https://t.me/+hdBuy78MUuZiYjhh",
        label: "joinTelegram",
        short: "footerJoinShort",
        external: true,
      },
      { id: "aportes", href: "/#aportes", label: "navAportes", short: null, external: false },
    ],
  );
});

test("an external # link is not an internal anchor", () => {
  const here = { origin: "https://bitacorabtc.org", pathname: "/" };
  assert.equal(internalHash("#comunidad", here), "comunidad");
  assert.equal(internalHash("/?lang=pt#soberania", here), "soberania");
  assert.equal(internalHash("/#contacto", here), "contacto");
  assert.equal(internalHash("/#contacto", { origin: here.origin, pathname: "/mapa" }), "");
  assert.equal(internalHash("/#roadmap", { origin: here.origin, pathname: "/legal" }), "");
  assert.equal(internalHash("https://bitacorabtc.org/#aprender", here), "aprender");
  assert.equal(internalHash("https://sovereign-conference.com/#program", here), "");
  assert.equal(internalHash("https://sovereign-conference.com/es/#program", here), "");
  assert.equal(internalHash("https://www.satlantis.io/embed/events/1002890/tickets", here), "");
});
