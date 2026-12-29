import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import {
  FEATURED_EVENTS,
  featuredActions,
  featuredHref,
  featuredLinks,
  featuredLinkSplit,
  featuredSourceLabel,
  featuredText,
  foreignLang,
  formatFeaturedCompact,
  formatFeaturedWhen,
  pickFeatured,
  pickSpecialFeatured,
  siteAsset,
} from "./featured-event.ts";
import type { FeaturedEvent } from "./featured-event.ts";

function contrast(ink: string, accent: string) {
  const lin = (channel: number) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const L = (hex: string) => {
    const r = Number.parseInt(hex.slice(1, 3), 16);
    const g = Number.parseInt(hex.slice(3, 5), 16);
    const b = Number.parseInt(hex.slice(5, 7), 16);
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  };
  const a = L(ink);
  const b = L(accent);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

const credit = { kind: "organizer" as const, artist: "x", source: "https://example.com/art" };

test("the banner rotates to the next event and hides when that instant passes", () => {
  assert.equal(pickFeatured("2026-10-30T12:00:00Z")?.id, "labitconf-2026");
  assert.equal(pickFeatured("2026-11-02T12:00:00Z")?.id, "bitcoin-historico-2026");
  assert.equal(pickFeatured("2026-11-11T00:00:00Z")?.id, "bitcoin-beach-2026");
  assert.equal(pickFeatured("2026-11-21T23:00:00Z")?.id, "bitcoin-beach-2026");
  assert.equal(pickFeatured("2026-11-22T00:00:00Z")?.id, "sovereign-2026");
  assert.equal(pickFeatured("2026-11-23T15:00:00-03:00")?.id, "sovereign-2026");
  const sov = pickFeatured("2026-11-23T12:00:00Z");
  assert.equal(sov?.id, "sovereign-2026");
  assert.match(sov?.links?.tickets || "", /satlantis\.io\/embed\/events\/1002890\/tickets/);
  assert.match(sov?.links?.agenda || "", /sovereign-conference\.com\/es\/#program/);
  assert.equal(pickFeatured("2026-11-24T15:00:00-03:00")?.id, "la-crypta-cowork-2026-11-24");
  assert.equal(pickFeatured("2026-11-24T14:59:00Z")?.id, "la-crypta-cowork-2026-11-24");
  assert.equal(pickFeatured("2026-11-25T02:59:00Z")?.id, "la-crypta-cowork-2026-11-24");
  assert.equal(pickFeatured("2026-11-25T03:00:00Z")?.id, "bitdevs-bh-2026-11-25");
  assert.equal(pickFeatured("2026-11-25T20:59:00-03:00")?.id, "bitdevs-bh-2026-11-25");
  assert.equal(pickFeatured("2026-11-25T21:00:00-03:00")?.id, "bitdevs-sp-2026-11-26");
  assert.equal(pickFeatured("2026-11-26T15:00:00-03:00")?.id, "bitdevs-sp-2026-11-26");
  assert.equal(pickFeatured("2026-11-26T23:59:00-03:00")?.id, "bitdevs-sp-2026-11-26");
  assert.equal(pickFeatured("2026-11-27T00:00:00-03:00")?.id, "bitdevs-ba-2026-11-28");
  assert.equal(pickFeatured("2026-11-28T16:00:00-03:00")?.id, "bitdevs-ba-2026-11-28");
  assert.equal(pickFeatured("2026-11-28T18:29:00-03:00")?.id, "bitdevs-ba-2026-11-28");
  assert.equal(pickFeatured("2026-11-28T18:30:00-03:00")?.id, "cafe-puntabitcoin-2026-11-30");
  assert.equal(pickFeatured("2026-11-30T18:59:00-03:00")?.id, "cafe-puntabitcoin-2026-11-30");
  assert.equal(pickFeatured("2026-11-30T19:00:00-03:00")?.id, "la-crypta-cowork-2026-12-01");
});

test("the next three BitDevs meetups chain without a gap and keep one clean link each", () => {
  const bh = pickFeatured("2026-11-25T19:30:00-03:00");
  const sp = pickFeatured("2026-11-26T12:00:00-03:00");
  const between = pickFeatured("2026-11-27T12:00:00-03:00");
  const ba = pickFeatured("2026-11-28T16:00:00-03:00");
  assert.equal(bh?.id, "bitdevs-bh-2026-11-25");
  assert.equal(sp?.id, "bitdevs-sp-2026-11-26");
  assert.equal(between?.id, "bitdevs-ba-2026-11-28");
  assert.equal(ba?.id, "bitdevs-ba-2026-11-28");
  assert.ok(bh && sp && ba);
  if (!bh || !sp || !ba) return;
  assert.deepEqual(
    featuredLinks(bh).map((link) => link.kind),
    ["event"],
  );
  assert.equal(
    featuredLinks(bh)[0]?.href,
    "https://www.meetup.com/pt-br/belo-horizonte-bitdevs/events/317255330/",
  );
  assert.deepEqual(
    featuredLinks(sp).map((link) => link.kind),
    ["event"],
  );
  assert.equal(
    featuredLinks(sp)[0]?.href,
    "https://saopaulobitdevs.org/2026-11-26-socratic-seminar-050",
  );
  assert.equal(sp.startsAt, undefined);
  assert.deepEqual(
    featuredLinks(ba).map((link) => link.kind),
    ["event", "tickets"],
  );
  assert.equal(featuredLinks(ba)[1]?.href, "https://app.evento.so/e/evt_nHFKpYNeAxpVQq1f");
  for (const event of [bh, sp, ba]) {
    assert.equal(event.credit.kind, "bitacora");
    assert.equal(event.image.width, 1200);
    assert.equal(event.image.height, 300);
    assert.ok(event.image.avif && event.image.webp);
    for (const link of featuredLinks(event)) {
      assert.equal(link.href.endsWith("#"), false);
      assert.equal(link.href.includes("utm_"), false);
    }
  }
  assert.equal(formatFeaturedCompact(bh.startsAt || "", "pt"), "Qua 25 nov · 19:00");
  assert.equal(formatFeaturedCompact(ba.startsAt || "", "es"), "Sáb 28 nov · 15:45");
  assert.equal(featuredText(bh.place, "es"), "Belo Horizonte");
  assert.equal(featuredText(sp.where, "pt"), "Vinteum, São Paulo, Brasil");
  assert.equal(featuredText(ba.where, "es"), "Cafe.te, Thames 937, Buenos Aires, Argentina");
});

test("an end without an explicit offset is ignored", () => {
  const loose = {
    id: "loose",
    endsAt: "2026-11-24T23:59:59",
    lang: "es",
    title: { es: "x", en: "x", pt: "x" },
    alt: { es: "x", en: "x", pt: "x" },
    accent: "#000000",
    ink: "#ffffff",
    credit,
    image: { src: "/x.png", width: 1, height: 1 },
  } satisfies FeaturedEvent;
  assert.equal(pickFeatured("2026-11-24T12:00:00Z", [loose]), null);
});

test("La Crypta keeps the event page and tickets, and skips a missing agenda", () => {
  const event = pickFeatured("2026-11-24T15:00:00Z");
  assert.ok(event);
  const links = featuredLinks(event);
  assert.deepEqual(
    links.map((link) => link.kind),
    ["event", "tickets"],
  );
  assert.equal(links[0]?.href, "https://eventos.lacrypta.ar/o/la-crypta/events/cowork-2026-11-24");
  assert.equal(
    links[1]?.href,
    "https://eventos.lacrypta.ar/o/la-crypta/events/cowork-2026-11-24#reservar",
  );
  assert.equal(formatFeaturedWhen(event.startsAt || "", "es").includes("11:59"), true);
  assert.match(formatFeaturedWhen(event.startsAt || "", "es"), /24/);
  assert.match(formatFeaturedWhen(event.startsAt || "", "es"), /noviembre/i);
  assert.equal(featuredText(event.where, "en"), "Villanueva 1367, CABA, Argentina");
  assert.equal(
    formatFeaturedWhen(event.startsAt || "", "es"),
    "martes 24 de noviembre de 2026, 11:59",
  );
  assert.equal(formatFeaturedCompact(event.startsAt || "", "es"), "Mar 24 nov · 11:59");
  assert.equal(formatFeaturedCompact(event.startsAt || "", "en"), "Tue 24 Nov · 11:59");
  assert.equal(formatFeaturedCompact(event.startsAt || "", "pt"), "Ter 24 nov · 11:59");
  assert.equal(featuredText(event.place, "es"), "CABA");
  assert.deepEqual(featuredLinkSplit("Página del evento {title}", "Página del evento"), {
    lead: " ",
    tail: "",
  });
  assert.deepEqual(featuredLinkSplit("Entradas para {title}", "Entradas"), {
    lead: " para ",
    tail: "",
  });
  assert.equal(featuredLinkSplit("Otra cosa {title}", "Entradas"), null);
  assert.match(event.alt.es, /Coworking en La Crypta/);
  assert.match(event.alt.es, /24 de noviembre de 2026/);
  assert.match(event.alt.es, /Villanueva 1367/);
  assert.equal(event.lang, "es");
  assert.equal(event.credit.kind, "bitacora");
  if (event.credit.kind !== "bitacora") return;
  assert.equal(event.credit.identity, "La Crypta");
  assert.equal(event.credit.source, links[0]?.href);
  const esCredit = `Diseño: Bitácora BTC, con la identidad visual de ${event.credit.identity}.`;
  const enCredit = `Design: Bitácora BTC, using the visual identity of ${event.credit.identity}.`;
  const ptCredit = `Design: Bitácora BTC, com a identidade visual de ${event.credit.identity}.`;
  assert.equal(esCredit, "Diseño: Bitácora BTC, con la identidad visual de La Crypta.");
  assert.equal(enCredit, "Design: Bitácora BTC, using the visual identity of La Crypta.");
  assert.equal(ptCredit, "Design: Bitácora BTC, com a identidade visual de La Crypta.");
  assert.doesNotMatch(`${esCredit}\n${enCredit}\n${ptCredit}`, /Arte: La Crypta/);
  assert.equal(foreignLang(event.lang, "en"), "es");
  assert.equal(foreignLang(event.lang, "pt"), "es");
  assert.equal(foreignLang(event.lang, "es"), undefined);
  assert.ok(contrast(event.ink, event.accent) >= 4.5);
});

test("duplicate and non-https links are dropped", () => {
  const event = {
    id: "links",
    endsAt: "2026-12-01T00:00:00Z",
    lang: "es",
    title: { es: "x", en: "x", pt: "x" },
    alt: { es: "x", en: "x", pt: "x" },
    accent: "#000000",
    ink: "#ffffff",
    credit,
    image: { src: "/x.png", width: 1, height: 1 },
    links: {
      event: "https://example.com/e",
      tickets: "https://example.com/e",
      agenda: "http://example.com/a",
    },
  } satisfies FeaturedEvent;
  assert.deepEqual(featuredLinks(event), [{ kind: "event", href: "https://example.com/e" }]);
  assert.equal(featuredHref("https://example.com/e?utm_source=bitacora"), "");
  assert.equal(featuredHref("https://example.com/e?fbclid=1"), "");
  assert.equal(siteAsset("https://eventos.lacrypta.ar/banner.png"), "");
  assert.equal(siteAsset("//cdn.example/banner.png"), "");
  assert.equal(
    siteAsset("/eventos/la-crypta-cowork-2026-11-24.avif"),
    "/eventos/la-crypta-cowork-2026-11-24.avif",
  );
});

test("every featured image stays on this site and button colors clear 4.5:1", () => {
  for (const event of FEATURED_EVENTS) {
    assert.equal(siteAsset(event.image.src), event.image.src);
    if (event.image.avif) assert.equal(siteAsset(event.image.avif), event.image.avif);
    if (event.image.webp) assert.equal(siteAsset(event.image.webp), event.image.webp);
    assert.ok(featuredHref(event.credit.source), event.id);
    assert.ok(contrast(event.ink, event.accent) >= 4.5, event.id);
    for (const link of featuredLinks(event)) assert.equal(link.href.includes("utm_"), false);
  }
});

test("the banner is a link row, not a sponsored seal, and does not hardcode the event", () => {
  const banner = readFileSync(
    new URL("../components/dashboard/featured-event-banner.tsx", import.meta.url),
    "utf8",
  );
  const i18n = readFileSync(new URL("../lib/i18n.ts", import.meta.url), "utf8");
  assert.match(banner, /pickFeatured/);
  assert.match(banner, /featuredLinks/);
  assert.match(banner, /siteAsset/);
  assert.match(banner, /loading="lazy"/);
  assert.match(banner, /image\/avif/);
  assert.match(banner, /rel="noopener noreferrer"/);
  assert.match(banner, /aria-describedby/);
  assert.match(banner, /featuredKicker/);
  assert.match(banner, /foreignLang/);
  assert.match(banner, /featuredCreditDesign/);
  assert.match(banner, /lang=\{titleLang\}/);
  assert.match(banner, /sr-only/);
  assert.match(banner, /featuredPageShort/);
  assert.match(banner, /featuredSourceLink/);
  assert.match(banner, /formatFeaturedCompact/);
  assert.match(banner, /bg-primary/);
  assert.match(banner, /text-muted-foreground/);
  assert.match(banner, /rounded-\[12px\]/);
  assert.match(banner, /h-auto w-full object-contain/);
  assert.match(banner, /sm:justify-between/);
  assert.doesNotMatch(banner, /sm:flex-row sm:items-center">/);
  assert.doesNotMatch(banner, /sm:max-w-\[68%\]/);
  assert.doesNotMatch(banner, /object-left/);
  assert.doesNotMatch(banner, /max-h-32/);
  assert.doesNotMatch(banner, /sm:max-h-\[200px\]/);
  assert.doesNotMatch(banner, /border-2 border-foreground/);
  assert.doesNotMatch(banner, /event\.note|event\.where|featuredSource[^L]/);
  assert.ok(contrast("#ffffff", "#9a5600") >= 4.5);
  assert.ok(contrast("#5c6370", "#ffffff") >= 4.5);
  assert.doesNotMatch(
    banner,
    /labitKicker|Patrocinado|Sponsored|patrocinado|alianza|lacrypta\.ar|https?:\/\/|youtube|Ver en vivo/,
  );
  const special = readFileSync(
    new URL("../components/dashboard/labitconf-banner.tsx", import.meta.url),
    "utf8",
  );
  const data = readFileSync(new URL("../content/featured-events.ts", import.meta.url), "utf8");
  assert.doesNotMatch(
    special + data + i18n,
    /youtube|cryptaCta|Ver en vivo|Watch live|Ver ao vivo/,
  );
  assert.match(data, /sovereign-2026/);
  assert.match(special, /SovereignBanner/);
  assert.match(special, /BeachSplit/);
  assert.match(i18n, /Diseño: Bitácora BTC, con la identidad visual de \{identity\}/);
  assert.match(i18n, /Design: Bitácora BTC, using the visual identity of \{identity\}/);
  assert.match(i18n, /Design: Bitácora BTC, com a identidade visual de \{identity\}/);
  assert.match(i18n, /Evento destacado/);
  assert.match(i18n, /Página del evento \{title\}/);
  assert.match(i18n, /Entradas para \{title\}/);
  assert.match(i18n, /Agenda de la comunidad: \{title\}/);
  assert.match(i18n, /Se abre el sitio del evento en otra pestaña/);
  assert.doesNotMatch(
    i18n,
    /labitKicker|Destacado · LABITCONF|Featured · LABITCONF|Destaque · LABITCONF|Patrocinado|en alianza/,
  );
});

test("Crypto Talks stays a special banner above BitdevsBA and hides at 22:00 Montevideo", () => {
  const during = "2026-11-28T16:00:00-03:00";
  assert.equal(pickFeatured(during)?.id, "bitdevs-ba-2026-11-28");
  const live = pickSpecialFeatured(during);
  assert.deepEqual(
    live.map((event) => event.id),
    ["crypto-talks-2026-11-28"],
  );
  assert.equal(pickFeatured("2026-11-28T18:30:00-03:00")?.id, "cafe-puntabitcoin-2026-11-30");
  assert.equal(pickSpecialFeatured("2026-11-28T18:30:00-03:00")[0]?.id, "crypto-talks-2026-11-28");
  assert.equal(pickSpecialFeatured("2026-11-28T21:59:00-03:00")[0]?.id, "crypto-talks-2026-11-28");
  assert.deepEqual(pickSpecialFeatured("2026-11-28T22:00:00-03:00"), []);
  assert.deepEqual(pickSpecialFeatured("2026-11-29T01:00:00Z"), []);

  const talk = live[0];
  assert.ok(talk);
  if (!talk) return;
  assert.equal(talk.variant, "special");
  assert.equal(Date.parse(talk.startsAt || ""), Date.parse("2026-11-28T21:00:00Z"));
  assert.equal(Date.parse(talk.endsAt), Date.parse("2026-11-29T01:00:00Z"));
  assert.equal(formatFeaturedCompact(talk.startsAt || "", "es"), "Sáb 28 nov · 18:00");
  assert.equal(formatFeaturedCompact(talk.startsAt || "", "en"), "Sat 28 Nov · 18:00");
  assert.equal(formatFeaturedCompact(talk.startsAt || "", "pt"), "Sáb 28 nov · 18:00");
  assert.equal(talk.links?.agenda, undefined);
  assert.equal(
    featuredLinks(talk)
      .map((link) => link.kind)
      .join(),
    "event",
  );
  assert.deepEqual(
    featuredActions(talk).map((link) => link.href),
    ["https://luma.com/u6dg4pio", "https://luma.com/u6dg4pio"],
  );
  assert.equal(featuredSourceLabel(talk.credit.source), "luma.com/u6dg4pio");
  assert.equal(talk.credit.kind, "image");
  if (talk.credit.kind !== "image") return;
  assert.equal(talk.credit.artist, "Crypto Talks / Descubriendo Bitcoin");
  assert.equal(featuredText(talk.cta?.tickets?.short, "es"), "Inscribirse (gratis)");
  assert.equal(featuredText(talk.cta?.tickets?.short, "en"), "Register (free)");
  assert.equal(featuredText(talk.cta?.tickets?.short, "pt"), "Inscrever-se (grátis)");
  assert.deepEqual(
    featuredLinkSplit(featuredText(talk.cta?.tickets?.full, "es"), "Inscribirse (gratis)"),
    {
      lead: " a ",
      tail: "",
    },
  );
  assert.deepEqual(
    featuredLinkSplit(featuredText(talk.cta?.tickets?.full, "en"), "Register (free)"),
    {
      lead: " for ",
      tail: "",
    },
  );
  assert.deepEqual(
    featuredLinkSplit(featuredText(talk.cta?.tickets?.full, "pt"), "Inscrever-se (grátis)"),
    {
      lead: " em ",
      tail: "",
    },
  );
  assert.match(featuredText(talk.note, "es"), /desde cero/);
  assert.match(featuredText(talk.note, "en"), /from scratch/);
  assert.match(featuredText(talk.note, "pt"), /a partir do zero/);
  assert.match(featuredText(talk.where, "es"), /Sala Tempus/);
  assert.match(featuredText(talk.hosts, "en"), /Roderich's Crypto House/);
  assert.match(featuredText(talk.program, "pt"), /Iván Kaleja/);
  assert.equal(talk.image.width, 640);
  assert.equal(talk.image.height, 640);
  assert.ok(contrast("#ffffff", "#2d61e6") >= 4.5);
  assert.ok(contrast("#ffffff", "#1f4ed5") >= 4.5);
  assert.ok(contrast("#f4f2f1", "#1a1a1d") >= 4.5);
  assert.ok(contrast("#dd8f5b", "#1a1a1d") >= 4.5);
  // #3671f5 (el extremo claro pedido) queda en 4.34:1 con blanco. El botón arranca en #2d61e6.
  assert.ok(contrast("#ffffff", "#3671f5") < 4.5);

  const view = readFileSync(
    new URL("../components/dashboard/special-event-banner.tsx", import.meta.url),
    "utf8",
  );
  const shell = readFileSync(
    new URL("../components/dashboard/featured-event-banner.tsx", import.meta.url),
    "utf8",
  );
  assert.match(shell, /pickSpecialFeatured/);
  assert.match(shell, /SpecialEventBanner/);
  assert.match(view, /featuredActions/);
  assert.match(view, /loading="lazy"/);
  assert.match(view, /image\/avif/);
  assert.match(view, /image\/webp/);
  assert.match(view, /rel="noopener noreferrer"/);
  assert.match(view, /target="_blank"/);
  assert.match(view, /aria-describedby/);
  assert.match(view, /featuredSpecialKicker/);
  assert.match(view, /featuredCreditImage/);
  assert.match(view, /width=\{event\.image\.width\}/);
  assert.match(view, /height=\{event\.image\.height\}/);
  assert.match(view, /#2d61e6,#1f4ed5/);
  assert.match(view, /w-full object-contain/);
  assert.match(view, /max-h-\[28rem\]/);
  assert.doesNotMatch(view, /sm:flex-row sm:items-start/);
  assert.doesNotMatch(view, /sm:h-\[200px\] sm:w-\[200px\]/);
  assert.doesNotMatch(view, /#3671f5|Plus Jakarta|fontsource|https?:\/\/|utm_|Agenda<\/a>/);
});

test("Café PuntaBitcoin is the compact featured card and hides at 19:00 Montevideo", () => {
  const during = "2026-11-29T12:00:00-03:00";
  assert.deepEqual(pickSpecialFeatured(during), []);
  assert.equal(pickFeatured("2026-11-28T18:30:00-03:00")?.id, "cafe-puntabitcoin-2026-11-30");
  const event = pickFeatured(during);
  assert.equal(event?.id, "cafe-puntabitcoin-2026-11-30");
  assert.equal(pickFeatured("2026-11-30T17:00:00-03:00")?.id, "cafe-puntabitcoin-2026-11-30");
  assert.equal(pickFeatured("2026-11-30T18:59:00-03:00")?.id, "cafe-puntabitcoin-2026-11-30");
  assert.equal(pickFeatured("2026-11-30T19:00:00-03:00")?.id, "la-crypta-cowork-2026-12-01");
  assert.equal(pickFeatured("2026-11-30T22:00:00Z")?.id, "la-crypta-cowork-2026-12-01");
  assert.ok(event);
  if (!event) return;
  assert.equal(event.variant, undefined);
  assert.equal(Date.parse(event.startsAt || ""), Date.parse("2026-11-30T20:00:00Z"));
  assert.equal(Date.parse(event.endsAt), Date.parse("2026-11-30T22:00:00Z"));
  assert.equal(formatFeaturedCompact(event.startsAt || "", "es"), "Lun 30 nov · 17:00");
  assert.equal(formatFeaturedCompact(event.startsAt || "", "en"), "Mon 30 Nov · 17:00");
  assert.equal(formatFeaturedCompact(event.startsAt || "", "pt"), "Seg 30 nov · 17:00");
  assert.equal(event.lang, "es");
  assert.equal(featuredText(event.title, "en"), "Café PuntaBitcoin · Wallets y Seguridad");
  assert.equal(foreignLang(event.lang, "en"), "es");
  assert.equal(foreignLang(event.lang, "pt"), "es");
  assert.equal(foreignLang(event.lang, "es"), undefined);
  assert.equal(featuredText(event.place, "es"), "Punta del Este");
  assert.match(featuredText(event.where, "es"), /Local 3/);
  assert.match(featuredText(event.where, "en"), /Unit 3/);
  assert.match(featuredText(event.where, "pt"), /Uruguai/);
  assert.equal(featuredText(event.note, "es"), "Entrada libre. Cupo: 50 personas.");
  assert.equal(featuredText(event.note, "en"), "Free entry. Capacity: 50.");
  assert.equal(featuredText(event.note, "pt"), "Entrada livre. Vagas: 50.");
  assert.match(event.alt.es, /Afiche de Café PuntaBitcoin/);
  assert.match(event.alt.en, /Poster for Café PuntaBitcoin/);
  assert.match(event.alt.pt, /Cartaz de Café PuntaBitcoin/);
  assert.deepEqual(featuredLinks(event).map((link) => link.kind), ["event", "tickets"]);
  assert.equal(featuredLinks(event)[0]?.href, "https://www.satlantis.io/events/1003113/cafe-puntabitcoin-wallets-y-seguridad");
  assert.equal(featuredLinks(event)[1]?.href, "https://app.cluborange.org/YimX2a8F");
  for (const link of featuredLinks(event)) assert.equal(link.href.includes("utm_"), false);
  assert.equal(event.credit.kind, "bitacora");
  if (event.credit.kind !== "bitacora") return;
  assert.equal(event.credit.identity, "PuntaBitcoin");
  assert.equal(event.credit.source, featuredLinks(event)[0]?.href);
  assert.equal(featuredSourceLabel(event.credit.source), "www.satlantis.io/events/1003113/cafe-puntabitcoin-wallets-y-seguridad");
  assert.equal(event.image.width, 1200);
  assert.equal(event.image.height, 630);
  assert.equal(event.image.src, "/eventos/cafe-puntabitcoin-2026-11-30.png");
  assert.equal(event.image.avif, "/eventos/cafe-puntabitcoin-2026-11-30.avif");
  assert.equal(event.image.webp, "/eventos/cafe-puntabitcoin-2026-11-30.webp");
  assert.ok(contrast(event.ink, event.accent) >= 4.5);
});

test("a card with two windows hides in the gap and yields to the one that closes first", () => {
  const image = { src: "/x.png", width: 1, height: 1 };
  const base = {
    lang: "es" as const,
    title: { es: "x", en: "x", pt: "x" },
    alt: { es: "x", en: "x", pt: "x" },
    accent: "#000000",
    ink: "#ffffff",
    credit,
    image,
  };
  const wide = {
    ...base,
    id: "wide",
    startsAt: "2026-12-02T04:00:00-03:00",
    endsAt: "2026-12-06T00:00:00-03:00",
    windows: [
      { startsAt: "2026-12-02T00:00:00-03:00", endsAt: "2026-12-03T00:00:00-03:00" },
      { startsAt: "2026-12-04T00:00:00-03:00", endsAt: "2026-12-06T00:00:00-03:00" },
    ],
  } satisfies FeaturedEvent;
  const local = {
    ...base,
    id: "local",
    startsAt: "2026-12-03T21:00:00-03:00",
    endsAt: "2026-12-04T00:00:00-03:00",
    windows: [{ startsAt: "2026-12-03T00:00:00-03:00", endsAt: "2026-12-04T00:00:00-03:00" }],
  } satisfies FeaturedEvent;
  const events = [wide, local];
  assert.equal(pickFeatured("2026-12-01T12:00:00-03:00", events), null);
  assert.equal(pickFeatured("2026-12-02T12:00:00-03:00", events)?.id, "wide");
  assert.equal(pickFeatured("2026-12-03T00:00:00-03:00", events)?.id, "local");
  assert.equal(pickFeatured("2026-12-03T22:00:00-03:00", events)?.id, "local");
  assert.equal(pickFeatured("2026-12-04T00:00:00-03:00", events)?.id, "wide");
  assert.equal(pickFeatured("2026-12-05T23:59:00-03:00", events)?.id, "wide");
  assert.equal(pickFeatured("2026-12-06T00:00:00-03:00", events), null);
  const loose = {
    ...base,
    id: "loose-window",
    endsAt: "2026-12-02T00:00:00-03:00",
    windows: [{ startsAt: "2026-12-01T00:00:00", endsAt: "2026-12-02T00:00:00-03:00" }],
  } satisfies FeaturedEvent;
  assert.equal(pickFeatured("2026-12-01T12:00:00-03:00", [loose]), null);
});

test("the week of 30 Nov 2026 shows one card at a time", () => {
  const want: ReadonlyArray<readonly [string, string | null]> = [
    ["2026-11-30T20:00:00-03:00", "la-crypta-cowork-2026-12-01"],
    ["2026-12-01T12:00:00-03:00", "la-crypta-cowork-2026-12-01"],
    ["2026-12-02T12:00:00-03:00", "africa-bitcoin-conference-2026"],
    ["2026-12-03T22:00:00-03:00", "bitdevs-cdmx-018-2026-12-03"],
    ["2026-12-04T12:00:00-03:00", "africa-bitcoin-conference-2026"],
    ["2026-12-06T12:00:00-03:00", "aureo-privacidad-2026-12-09"],
    ["2026-12-17T12:00:00-03:00", "bitdevs-sp-2026-12-17"],
    ["2026-12-20T12:00:00-03:00", "bitchill-s04-2027-01-16"],
    ["2027-01-28T12:00:00-03:00", "running-bitcoin-challenge-2027-01-10"],
    ["2027-01-29T12:00:00-03:00", "plan-b-forum-2027-01-29"],
    ["2027-01-31T12:00:00-03:00", "running-bitcoin-challenge-2027-01-10"],
    ["2027-02-01T12:00:00-03:00", "boss-challenge-2027-01-11"],
    ["2027-02-21T12:00:00-03:00", "african-bitcoin-circular-economy-summit-2027-02-25"],
    ["2027-02-26T12:00:00-03:00", "adopting-bitcoin-cape-town-2027-02-26"],
    ["2027-02-28T00:00:00-03:00", null],
  ];
  for (const [iso, id] of want) assert.equal(pickFeatured(iso)?.id ?? null, id, iso);

  // Hasta las 19:00 esta rama no muestra nada. Café PuntaBitcoin (PR #5) ocupa ese hueco y cierra a las 19:00.
  for (const iso of ["2026-11-28T18:30:00-03:00", "2026-11-30T18:59:00-03:00"]) {
    const id = pickFeatured(iso)?.id ?? null;
    assert.ok(id === null || id === "cafe-puntabitcoin-2026-11-30", `${iso} ${id}`);
  }
  assert.equal(pickFeatured("2026-11-30T19:00:00-03:00")?.id, "la-crypta-cowork-2026-12-01");
  assert.equal(pickFeatured("2026-12-02T00:00:00-03:00")?.id, "africa-bitcoin-conference-2026");
  assert.equal(pickFeatured("2026-12-03T00:00:00-03:00")?.id, "bitdevs-cdmx-018-2026-12-03");
  assert.equal(pickFeatured("2026-12-04T00:00:00-03:00")?.id, "africa-bitcoin-conference-2026");
  assert.equal(pickFeatured("2026-12-06T00:00:00-03:00")?.id, "aureo-privacidad-2026-12-09");
  assert.equal(pickFeatured("2026-12-09T22:00:00-03:00")?.id, "bitcoin-night-2026-12-16");
  assert.equal(pickFeatured("2026-12-16T23:00:00-03:00")?.id, "bitdevs-sp-2026-12-17");
  assert.equal(pickFeatured("2026-12-18T00:00:00-03:00")?.id, "btc-in-dc-2026-12-18");
  assert.equal(pickFeatured("2026-12-19T19:00:00-03:00")?.id, "bitchill-s04-2027-01-16");
  assert.equal(pickFeatured("2027-01-27T17:59:00-03:00")?.id, "bitchill-s04-2027-01-16");
  assert.equal(pickFeatured("2027-01-27T18:00:00-03:00")?.id, "running-bitcoin-challenge-2027-01-10");
  assert.equal(pickFeatured("2027-01-28T23:59:00-03:00")?.id, "running-bitcoin-challenge-2027-01-10");
  assert.equal(pickFeatured("2027-01-29T00:00:00-03:00")?.id, "plan-b-forum-2027-01-29");
  assert.equal(pickFeatured("2027-01-31T02:44:00-03:00")?.id, "plan-b-forum-2027-01-29");
  assert.equal(pickFeatured("2027-01-31T02:45:00-03:00")?.id, "running-bitcoin-challenge-2027-01-10");
  assert.equal(pickFeatured("2027-01-31T23:59:00-03:00")?.id, "running-bitcoin-challenge-2027-01-10");
  assert.equal(pickFeatured("2027-02-01T00:00:00-03:00")?.id, "boss-challenge-2027-01-11");
  assert.equal(pickFeatured("2027-02-19T23:59:00-03:00")?.id, "boss-challenge-2027-01-11");
  assert.equal(pickFeatured("2027-02-20T00:00:00-03:00")?.id, "african-bitcoin-circular-economy-summit-2027-02-25");
  assert.equal(pickFeatured("2027-02-25T23:59:00-03:00")?.id, "african-bitcoin-circular-economy-summit-2027-02-25");
  assert.equal(pickFeatured("2027-02-26T00:00:00-03:00")?.id, "adopting-bitcoin-cape-town-2027-02-26");
  assert.equal(pickFeatured("2027-02-27T23:59:00-03:00")?.id, "adopting-bitcoin-cape-town-2027-02-26");
  assert.equal(pickFeatured("2027-02-28T00:00:00-03:00"), null);

  const ids = [
    "la-crypta-cowork-2026-12-01",
    "africa-bitcoin-conference-2026",
    "bitdevs-cdmx-018-2026-12-03",
    "aureo-privacidad-2026-12-09",
    "bitcoin-night-2026-12-16",
    "bitdevs-sp-2026-12-17",
    "btc-in-dc-2026-12-18",
    "bitchill-s04-2027-01-16",
    "running-bitcoin-challenge-2027-01-10",
    "plan-b-forum-2027-01-29",
    "boss-challenge-2027-01-11",
    "african-bitcoin-circular-economy-summit-2027-02-25",
    "adopting-bitcoin-cape-town-2027-02-26",
  ];
  const byId = new Map(FEATURED_EVENTS.map((event) => [event.id, event]));
  const chain = [
    ["2026-11-30T19:00:00-03:00", "2026-12-02T00:00:00-03:00"],
    ["2026-12-02T00:00:00-03:00", "2026-12-03T00:00:00-03:00"],
    ["2026-12-03T00:00:00-03:00", "2026-12-04T00:00:00-03:00"],
    ["2026-12-04T00:00:00-03:00", "2026-12-06T00:00:00-03:00"],
    ["2026-12-06T00:00:00-03:00", "2026-12-09T22:00:00-03:00"],
    ["2026-12-09T22:00:00-03:00", "2026-12-16T23:00:00-03:00"],
    ["2026-12-16T23:00:00-03:00", "2026-12-18T00:00:00-03:00"],
    ["2026-12-18T00:00:00-03:00", "2026-12-19T19:00:00-03:00"],
    ["2026-12-19T19:00:00-03:00", "2027-01-27T18:00:00-03:00"],
    ["2027-01-27T18:00:00-03:00", "2027-01-29T00:00:00-03:00"],
    ["2027-01-29T00:00:00-03:00", "2027-01-31T02:45:00-03:00"],
    ["2027-01-31T02:45:00-03:00", "2027-02-01T00:00:00-03:00"],
    ["2027-02-01T00:00:00-03:00", "2027-02-20T00:00:00-03:00"],
    ["2027-02-20T00:00:00-03:00", "2027-02-26T00:00:00-03:00"],
    ["2027-02-26T00:00:00-03:00", "2027-02-28T00:00:00-03:00"],
  ];
  const windows = ids
    .flatMap((id) => byId.get(id)?.windows ?? [])
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  assert.deepEqual(
    windows.map((window) => [window.startsAt, window.endsAt]),
    chain,
  );
  for (let i = 1; i < chain.length; i += 1) assert.equal(chain[i]?.[0], chain[i - 1]?.[1]);

  const crypta = byId.get("la-crypta-cowork-2026-12-01");
  assert.equal(formatFeaturedCompact(crypta?.startsAt || "", "es"), "Mar 1 dic · 11:59");
  assert.equal(crypta?.links?.agenda, undefined);
  assert.deepEqual(
    featuredLinks(crypta!).map((link) => link.kind),
    ["event", "tickets"],
  );

  const africa = byId.get("africa-bitcoin-conference-2026");
  assert.equal(africa?.windows?.length, 2);
  assert.equal(featuredText(africa?.whenLine, "es"), "Mié 2 dic – Sáb 5 dic");
  assert.equal(featuredText(africa?.whenLine, "en"), "Wed 2 Dec – Sat 5 Dec");
  assert.equal(featuredText(africa?.whenLine, "pt"), "Qua 2 dez – Sáb 5 dez");
  assert.deepEqual(
    featuredLinks(africa!).map((link) => link.kind),
    ["event", "tickets", "agenda"],
  );
  assert.equal(africa?.links?.agenda, "https://africabitcoinconference2026.sched.com/");

  const cdmx = byId.get("bitdevs-cdmx-018-2026-12-03");
  assert.equal(Date.parse(cdmx?.startsAt || ""), Date.parse("2026-12-04T00:00:00Z"));
  assert.equal(Date.parse(cdmx?.endsAt || ""), Date.parse("2026-12-04T03:00:00Z"));
  assert.equal(formatFeaturedCompact(cdmx?.startsAt || "", "es"), "Jue 3 dic · 21:00");
  assert.deepEqual(
    featuredLinks(cdmx!).map((link) => link.kind),
    ["event"],
  );
  assert.equal(cdmx?.links?.tickets, "https://luma.com/02bin3ql");

  const aureo = byId.get("aureo-privacidad-2026-12-09");
  assert.equal(formatFeaturedCompact(aureo?.startsAt || "", "pt"), "Qua 9 dez · 21:00");
  assert.equal(aureo?.endsAt, "2026-12-09T22:00:00-03:00");
  assert.deepEqual(
    featuredLinks(aureo!).map((link) => link.kind),
    ["event"],
  );

  const night = byId.get("bitcoin-night-2026-12-16");
  assert.equal(night?.startsAt, "2026-12-16T20:00:00-03:00");
  assert.equal(night?.endsAt, "2026-12-16T23:00:00-03:00");
  assert.equal(formatFeaturedCompact(night?.startsAt || "", "en"), "Wed 16 Dec · 20:00");
  assert.equal(night?.links?.agenda, undefined);
  assert.deepEqual(
    featuredLinks(night!).map((link) => link.kind),
    ["event"],
  );

  const sp = byId.get("bitdevs-sp-2026-12-17");
  assert.equal(sp?.startsAt, undefined);
  assert.equal(featuredText(sp?.whenLine, "es"), "Jue 17 dic · Horario a confirmar");
  assert.equal(featuredText(sp?.whenLine, "pt"), "Qui 17 dez · Horário a confirmar");
  assert.equal(featuredText(sp?.whenLine, "en"), "Thu 17 Dec · Time TBC");
  assert.deepEqual(
    featuredLinks(sp!).map((link) => link.kind),
    ["event"],
  );
  assert.equal(sp?.links?.tickets, undefined);
  assert.equal(sp?.links?.agenda, undefined);

  const dc = byId.get("btc-in-dc-2026-12-18");
  assert.equal(dc?.endsAt, "2026-12-19T19:00:00-03:00");
  assert.deepEqual(
    featuredLinks(dc!).map((link) => link.kind),
    ["event", "tickets", "agenda"],
  );

  const chill = byId.get("bitchill-s04-2027-01-16");
  assert.equal(chill?.endsAt, "2027-01-27T18:00:00-03:00");
  assert.equal(featuredText(chill?.place, "es"), "Roatán");

  const plan = byId.get("plan-b-forum-2027-01-29");
  assert.equal(plan?.endsAt, "2027-01-31T02:45:00-03:00");
  assert.equal(Date.parse(plan?.endsAt || ""), Date.parse("2027-01-31T05:45:00Z"));
  assert.equal(plan?.windows?.[0]?.startsAt, "2027-01-29T00:00:00-03:00");
  assert.equal(plan?.links?.agenda, undefined);
  assert.deepEqual(
    featuredLinks(plan!).map((link) => link.kind),
    ["event", "tickets"],
  );
  assert.equal(plan?.links?.tickets, "https://tickets.planb.sv/events/planbelsalvador/2043475");

  const rbc = byId.get("running-bitcoin-challenge-2027-01-10");
  assert.equal(rbc?.windows?.length, 2);
  assert.equal(featuredText(rbc?.whenLine, "es"), "Dom 10 ene – Dom 31 ene");
  assert.deepEqual(
    featuredLinks(rbc!).map((link) => link.kind),
    ["event", "tickets"],
  );
  assert.equal(rbc?.links?.tickets, "https://runningbitcoin.us/");

  const boss = byId.get("boss-challenge-2027-01-11");
  assert.equal(boss?.endsAt, "2027-02-20T00:00:00-03:00");
  assert.equal(boss?.links?.tickets, "https://tally.so/r/X5589O");

  const summit = byId.get("african-bitcoin-circular-economy-summit-2027-02-25");
  assert.equal(featuredText(summit?.whenLine, "en"), "Thu 25 Feb · Time TBC");
  assert.equal(featuredText(summit?.place, "pt"), "Cidade do Cabo");

  const cape = byId.get("adopting-bitcoin-cape-town-2027-02-26");
  assert.equal(cape?.startsAt, "2027-02-26T04:00:00-03:00");
  assert.equal(cape?.endsAt, "2027-02-28T00:00:00-03:00");
  assert.equal(cape?.links?.event, "https://za27.adoptingbitcoin.org/");

  for (const id of ids) {
    const event = byId.get(id);
    assert.ok(event, id);
    if (!event) continue;
    assert.equal(event.variant, undefined, id);
    assert.equal(event.credit.kind, "bitacora", id);
    assert.equal(event.image.width, 1200, id);
    assert.equal(event.image.height, 630, id);
    assert.ok(event.windows?.length, id);
    assert.equal(event.endsAt, event.windows[event.windows.length - 1]?.endsAt, id);
    assert.equal(event.credit.source, event.links?.event, id);
    for (const rel of [event.image.src, event.image.avif, event.image.webp]) {
      assert.equal(existsSync(new URL(`../../public${rel}`, import.meta.url)), true, rel);
    }
    for (const lang of ["es", "en", "pt"] as const) {
      assert.ok(event.alt[lang].length > 20, `${id} ${lang}`);
      assert.ok(event.title[lang].length > 0, `${id} ${lang}`);
    }
    for (const link of featuredLinks(event)) assert.equal(link.href.includes("utm_"), false, id);
  }
});
