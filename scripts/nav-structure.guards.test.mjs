import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  COMMUNITY_HUB,
  FOOTER_COMMUNITY_LINKS,
  FOOTER_PROJECT_LINKS,
  LEARN_HUB,
  MARKET_HUB,
  PRIMARY_NAV,
  UTILITY_NAV,
} from "../src/domain/nav.ts";
import { GRADE_HEX } from "../src/domain/merchant-grade.ts";
import { readDeskSrc } from "./desk-src.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const deskSrc = () => readDeskSrc();

function attrValues(src, name) {
  return [...src.matchAll(new RegExp(`\\b${name}="([^"]*)"`, "g"))].map((m) => m[1]);
}

/** Reglas `.site-foot` y la media query que las envuelve, si hay. */
function siteFootRules(css) {
  const found = [];
  const media = [];
  let i = 0;
  while (i < css.length) {
    if (css.startsWith("/*", i)) {
      const end = css.indexOf("*/", i + 2);
      i = end < 0 ? css.length : end + 2;
      continue;
    }
    if (css.startsWith("@media", i)) {
      const brace = css.indexOf("{", i);
      media.push(css.slice(i + 6, brace).trim());
      i = brace + 1;
      continue;
    }
    if (css[i] === "}") {
      if (media.length) media.pop();
      i++;
      continue;
    }
    if (/[.#a-zA-Z*]/.test(css[i]) && css[i] !== "@") {
      const brace = css.indexOf("{", i);
      if (brace < 0) break;
      const sel = css.slice(i, brace);
      const end = css.indexOf("}", brace);
      if (end < 0) break;
      const body = css.slice(brace + 1, end);
      if (sel.split(",").some((part) => part.trim() === ".site-foot")) {
        const pos = /position\s*:\s*([^;]+)/.exec(body);
        found.push({ query: media[media.length - 1] || "", position: pos ? pos[1].trim() : "" });
      }
      i = end + 1;
      continue;
    }
    i++;
  }
  return found;
}

test("D-NAV bar order is Mapa, Aprender, Comunidad, Mercado", () => {
  assert.deepEqual(
    PRIMARY_NAV.map((n) => n.id),
    ["mapa", "aprender", "comunidad", "mercado"],
  );
  assert.deepEqual(
    PRIMARY_NAV.map((n) => n.hash),
    ["mapa", "aprender", "comunidad", "mercado"],
  );
  const desk = deskSrc();
  assert.deepEqual(attrValues(desk, "data-room"), ["mapa", "aprender", "comunidad", "mercado"]);
  for (const id of PRIMARY_NAV.map((n) => n.id)) {
    assert.match(desk, new RegExp(`id="${id}"\\s+data-room="${id}"|data-room="${id}"`));
    assert.match(desk, new RegExp(`id="${id}"`));
  }
  assert.equal(attrValues(read("src/routes/mapa.tsx"), "data-room")[0], "mapa");
});

test("D-NAV-02 Aprender hub wraps conciencia, historia, pulso, minado and repaso", () => {
  const desk = deskSrc();
  assert.deepEqual(
    LEARN_HUB.map((n) => n.hash),
    ["conciencia", "historia", "minado", "pulso", "repaso"],
  );
  const ids = attrValues(desk, "id");
  const at = (id) => ids.indexOf(id);
  assert.ok(at("aprender") >= 0 && at("conciencia") > at("aprender"));
  assert.ok(
    at("historia") > at("conciencia") &&
      at("minado") > at("historia") &&
      at("pulso") > at("minado"),
  );
  assert.ok(at("pulso") < at("comunidad"));
  const aprender = desk.indexOf('data-room="aprender"');
  const comunidad = desk.indexOf('data-room="comunidad"');
  const quiz = desk.indexOf("<LearnQuiz");
  assert.ok(aprender >= 0 && quiz > aprender && quiz < comunidad, "repaso lives inside Aprender");
  assert.match(read("src/components/dashboard/learn-quiz.tsx"), /id="repaso"/);
  const roadmap = desk.indexOf("<RoadmapWeb3");
  const soberania = desk.indexOf("<SoberaniaBlock");
  assert.ok(quiz > aprender && roadmap > quiz && soberania > roadmap && soberania < comunidad, "Soberanía sits in Aprender under Hacia dónde vamos");
  assert.match(desk, /id="contacto"/);
  assert.match(desk, /id="aportes"/);
  assert.ok(desk.indexOf('id="contacto"') > desk.indexOf('id="feed"'));
  assert.ok(desk.indexOf('id="aportes"') > desk.indexOf('id="contacto"'));
  assert.ok(desk.indexOf('id="aportes"') < desk.indexOf('data-room="mercado"'));
  assert.match(desk, /LearnIndex/);
  assert.match(desk, /items=\{COMMUNITY_HUB\}/);
  assert.match(desk, /id="anuncios"/);
  assert.match(desk, /id="eventos"/);
  assert.match(desk, /id="feed"/);
  assert.match(desk, /sectorOf/);
  assert.match(read("src/components/dashboard/learn-index.tsx"), /items=\{LEARN_HUB\}/);
  assert.match(read("src/components/dashboard/hub-index.tsx"), /data-tab=\{item\.id\}/);
});

test("D-NAV-03 Red is nested inside Mercado", () => {
  assert.deepEqual(
    MARKET_HUB.map((n) => n.hash),
    ["mercado", "red"],
  );
  assert.ok(!PRIMARY_NAV.some((n) => n.id === "red"));
  const ids = attrValues(deskSrc(), "id");
  const at = (id) => ids.indexOf(id);
  assert.ok(at("mercado") >= 0 && at("red") > at("mercado") && at("red") < at("datos"));
});

test("D-NAV-04 header Sumate is a CTA, not a fifth destination", () => {
  const head = read("src/components/site-header.tsx");
  assert.match(head, /href=\{TELEGRAM_COMMUNITY\}/);
  assert.match(head, /navSumateShort/);
  assert.match(head, /data-destinos/);
  assert.match(head, /data-tab=\{item\.id\}/);
  assert.match(head, /legalPage \? LEGAL_NAV : PRIMARY_NAV/);
  assert.doesNotMatch(head, /requestJoinMap/);
  assert.ok(!PRIMARY_NAV.some((n) => n.id === "sumate" || n.id === "join"));
  assert.ok(!UTILITY_NAV.some((n) => n.id === "sumate"));
});

test("home and contact point crawlers at /mapa", () => {
  assert.match(read("src/components/dashboard/conciencia.tsx"), /href="\/mapa"/);
  assert.match(read("src/components/dashboard/contact.tsx"), /href="\/mapa"/);
  assert.equal(FOOTER_PROJECT_LINKS.find((link) => link.id === "mapa")?.href, "/#mapa");
  assert.equal(PRIMARY_NAV.find((n) => n.id === "mapa")?.hash, "mapa");
  assert.match(read("src/components/site-header.tsx"), /FOOTER_PROJECT_LINKS/);
  assert.match(read("src/lib/seo.ts"), /export const ORG_ORIGIN = "https:\/\/bitacorabtc\.org"/);
});

test("footer does not list Privacidad twice", () => {
  const head = read("src/components/site-header.tsx");
  assert.equal((head.match(/legalPrivacy/g) || []).length, 1);
  assert.match(head, /footerProject/);
  assert.match(head, /footerCommunity/);
  assert.match(head, /sm:grid-cols-3|grid-cols-3/);
  assert.equal(FOOTER_PROJECT_LINKS.find((link) => link.id === "hacia")?.short, "footerHaciaShort");
  assert.equal(
    FOOTER_COMMUNITY_LINKS.find((link) => link.id === "telegram")?.short,
    "footerJoinShort",
  );
  assert.match(head, /item\.short/);
  assert.match(head, /FOOTER_COMMUNITY_LINKS/);
  assert.match(read("src/components/contribute-qr.tsx"), /compact \? "h-7 px-2\.5 text-xs"/);
  assert.match(head, /min-h-6/);
  assert.match(head, /size-5/);
  assert.ok(!UTILITY_NAV.some((n) => n.id === "privacidad" || n.hash === "privacidad"));
});

test("carga shop does not require an address to enable Pedir código", () => {
  const form = read("src/components/map/map-compose-form.tsx");
  assert.match(form, /shopReady = Boolean\(shopName.trim\(\)\) && captchaOk && privacyOk/);
  assert.doesNotMatch(form, /pinMatchesAddress/);
  assert.match(read("src/components/map/address-search.tsx"), /addrOptional/);
  assert.doesNotMatch(read("src/components/map/address-search.tsx"), /aria-required="true"/);
});

test("wheel zoom waits for focus on map, globe and chart", () => {
  assert.match(read("src/components/map/spend-map.tsx"), /scrollWheelZoom: false/);
  assert.match(read("src/components/map/world-globe.tsx"), /enableZoom = true/);
  assert.match(read("src/components/map/world-globe.tsx"), /enableZoom = false/);
  const chart = read("src/components/dashboard/price-chart.tsx");
  assert.match(chart, /document.activeElement !== node/);
  assert.match(deskSrc(), /chartDisclaimer/);
});

test("globe keyboard rotates zooms and enters", () => {
  const globe = read("src/components/map/world-globe.tsx");
  assert.match(globe, /ArrowLeft/);
  assert.match(globe, /Escape/);
  assert.match(globe, /globeKeys/);
  assert.match(globe, /role="application"/);
  assert.match(globe, /el.tabIndex = -1/);
  const copy = read("src/lib/i18n.ts");
  assert.match(copy, /Flechas giran/);
  assert.match(copy, /Arrows spin/);
  assert.match(copy, /Setas giram/);
});

test("globe keeps overlay community logos when far", () => {
  const globe = read("src/components/map/world-globe.tsx");
  assert.match(globe, /FOUNDING_UY\.id/);
  assert.match(globe, /face: p\.logo \? \("logo" as const\)/);
  assert.doesNotMatch(globe, /own\.has\(p\.id\)/);
});

test("street-zoom shop pins can carry logo", () => {
  const ent = read("src/domain/entities.ts");
  assert.match(ent, /logo\?: string/);
  const fetch = read("src/infrastructure/btc-map.ts");
  assert.match(fetch, /zoom >= 13/);
  assert.match(fetch, /catalogShopsInBox/);
});

test("D-VIZ-01 candles share bit-stage and recharts is gone", () => {
  assert.match(read("src/components/dashboard/price-chart.tsx"), /bit-stage/);
  assert.match(deskSrc(), /bit-stage bg-plot/);
  assert.doesNotMatch(read("package.json"), /"recharts"/);
});

test("globe is the hero stage with overlay stats", () => {
  const globe = read("src/components/map/world-globe.tsx");
  assert.match(globe, /bit-globe/);
  assert.match(globe, /globeCitiesShort/);
  assert.match(globe, /grid-cols-2/);
  assert.match(globe, /rgba\(29,29,27,0\.12\)/);
  assert.doesNotMatch(globe, /absolute inset-x-0 top-0/);
  assert.match(globe, /altitude: 2\.05/);
  assert.match(read("src/components/map/spend-map.tsx"), /bit-globe/);
  assert.doesNotMatch(read("src/components/map/world-globe.tsx"), /flex min-h-0 flex-1 flex-col/);
});

test("responsive queries use Tailwind rem cuts and short viewport", () => {
  const css = read("src/styles.css");
  assert.match(css, /@media \(width >= 40rem\)/);
  assert.match(css, /@media \(width >= 64rem\)/);
  assert.match(css, /@media \(max-height: 32rem\)/);
  assert.match(css, /\.bit-spark/);
  assert.match(css, /min-height: 220px/);
  assert.match(css, /flex-shrink: 0/);
  assert.match(css, /height: 280px/);
  assert.match(css, /\.bit-globe/);
  assert.match(css, /\.map-fit/);
  assert.match(css, /calc\(100dvh - 18\.75rem\)/);
  assert.match(css, /\.chip-row/);
  assert.match(css, /\.chip \{/);
  assert.match(read("src/components/site-header.tsx"), /site-head/);
  assert.match(read("src/components/dashboard/etf-flow.tsx"), /bit-spark/);
});

test("D-VIZ-02 ETF and heatmap follow parent width", () => {
  const etf = read("src/components/dashboard/etf-flow.tsx");
  assert.match(etf, /useParentSize/);
  assert.match(etf, /width="100%"/);
  assert.doesNotMatch(etf, /const w = 720/);
  const heat = read("src/components/dashboard/liq-heatmap.tsx");
  assert.match(heat, /useParentSize/);
  assert.doesNotMatch(heat, /viewBox="0 0 920 400"/);
  assert.doesNotMatch(heat, /preserveAspectRatio="none"/);
});

test("D-VIZ-03 ticks hit-24 and EMA menu", () => {
  const chart = read("src/components/dashboard/price-chart.tsx");
  assert.match(chart, /slim \? 3/);
  assert.match(chart, /Math\.max\(layout\.bodyW, 24\)/);
  assert.match(chart, /pointer: coarse/);
  assert.match(read("src/components/dashboard/segmented.tsx"), /<details/);
});

test("i18n nav labels exist in es en pt", () => {
  const copy = read("src/lib/i18n.ts");
  for (const label of [
    "Historia de Bitcoin",
    "Bitcoin history",
    "História do Bitcoin",
    "Bitcoin hoy",
    "Bitcoin today",
    "Bitcoin hoje",
  ]) {
    assert.match(copy, new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
});

test("footer links Telegram Consciencia Bitcoin once", () => {
  const head = read("src/components/site-header.tsx");
  assert.match(head, /TELEGRAM_COMMUNITY/);
  assert.equal(
    FOOTER_COMMUNITY_LINKS.find((link) => link.id === "telegram")?.label,
    "joinTelegram",
  );
  assert.match(head, /FOOTER_COMMUNITY_LINKS/);
  assert.match(read("src/domain/nav.ts"), /t\.me\/\+hdBuy78MUuZiYjhh/);
  const copy = read("src/lib/i18n.ts");
  assert.match(copy, /Unite a Consciencia Bitcoin/);
  assert.match(copy, /Join Consciencia Bitcoin/);
  assert.match(copy, /Junte-se à Consciencia Bitcoin/);
});

test("Comunidad features the current event above anuncios", () => {
  const desk = deskSrc();
  const banner = desk.indexOf("<FeaturedEventBanner");
  const ads = desk.indexOf('id="anuncios"');
  assert.ok(banner > 0 && ads > banner, "banner must sit above anuncios");
  const src = read("src/components/dashboard/featured-event-banner.tsx");
  assert.match(src, /pickFeatured/);
  assert.match(src, /loading="lazy"/);
  assert.doesNotMatch(src, /lacrypta\.ar|Patrocinado|Sponsored/);
  const data = read("src/content/featured-events.ts");
  assert.match(data, /eventos\.lacrypta\.ar\/o\/la-crypta\/events\/cowork-2026-11-24/);
  assert.match(data, /2026-11-25T00:00:00-03:00/);
  const copy = read("src/lib/i18n.ts");
  assert.match(copy, /Evento destacado/);
  assert.match(copy, /Página del evento \{title\}/);
  assert.match(copy, /featuredPageShort: "Página del evento"/);
  assert.match(copy, /featuredTicketsShort: "Entradas"/);
  assert.match(copy, /Entradas para \{title\}/);
  assert.match(copy, /Agenda de la comunidad: \{title\}/);
  assert.match(copy, /Event page for \{title\}/);
  assert.match(copy, /Página do evento \{title\}/);
  assert.match(data, /kind: "bitacora"/);
  assert.match(data, /identity: "La Crypta"/);
  assert.match(data, /lang: "es"/);
  assert.match(copy, /Diseño: Bitácora BTC, con la identidad visual de \{identity\}/);
  assert.match(copy, /Design: Bitácora BTC, using the visual identity of \{identity\}/);
  assert.match(copy, /Design: Bitácora BTC, com a identidade visual de \{identity\}/);
  assert.doesNotMatch(data + copy, /Arte: La Crypta/);
  assert.doesNotMatch(src, /Patrocinado|Sponsored|en alianza/);
});

test("D-BANNER storage compacts after first visit", () => {
  const banner = read("src/components/storage-banner.tsx");
  assert.match(banner, /bitacora-storage-seen/);
  assert.match(banner, /data-compact/);
  assert.match(banner, /--storage-pad/);
  assert.match(read("src/components/site-header.tsx"), /--storage-pad/);
});

test("D-REV14-12 Pedir código and chips stay at 44px", () => {
  const patch = read("src/components/map/map-patch-form.tsx");
  const compose = read("src/components/map/map-compose-form.tsx");
  const button = read("src/components/ui/button.tsx");
  const css = read("src/styles.css");
  const submit = patch.slice(patch.indexOf('type="submit"'), patch.indexOf('t("patchSubmit")'));
  assert.doesNotMatch(submit, /size="sm"/);
  assert.match(submit, /min-h-11/);
  assert.match(submit, /text-sm/);
  assert.match(submit, /m-primary/);
  for (const key of ['t("proposeShop")', 't("publishComm")']) {
    const at = compose.indexOf(key);
    assert.ok(at > 0, key);
    const chunk = compose.slice(Math.max(0, at - 220), at);
    assert.match(chunk, /type="submit"/);
    assert.doesNotMatch(chunk, /size="sm"/);
    assert.match(chunk, /min-h-11/);
    assert.match(chunk, /text-sm/);
  }
  assert.match(button, /default: "h-11 px-4 text-sm"/);
  const chipTargets = [".chip", ".chip-scroll .chip"];
  for (const selector of chipTargets) {
    const bodies = cssRuleBodies(css, selector);
    assert.ok(bodies.length >= 1, `${selector} has a rule`);
    let sawFloor = false;
    for (const body of bodies) {
      const height = cssLengthPx(cssProp(body, "height") || cssProp(body, "min-height"));
      const minH = cssLengthPx(cssProp(body, "min-height") || cssProp(body, "height"));
      const font = cssLengthPx(cssProp(body, "font-size"));
      if (Number.isFinite(height) || Number.isFinite(minH)) {
        sawFloor = true;
        if (Number.isFinite(height)) assert.ok(height >= 44, `${selector} height ${height} < 44`);
        if (Number.isFinite(minH)) assert.ok(minH >= 44, `${selector} min-height ${minH} < 44`);
      }
      if (Number.isFinite(font)) assert.ok(font >= 14, `${selector} font-size ${font} < 14`);
    }
    assert.ok(sawFloor, `${selector} sets a height floor`);
  }
  const mobileAt = css.indexOf("@media (width < 40rem)");
  const mobile = css.slice(mobileAt);
  const mobilePrimary = cssRuleBodies(mobile, ".m-primary");
  let sawPrimaryFloor = false;
  for (const body of mobilePrimary) {
    const raw = cssProp(body, "min-height") || cssProp(body, "height");
    if (!raw) continue;
    sawPrimaryFloor = true;
    assert.ok(cssLengthPx(raw) >= 48, `mobile .m-primary stays >= 48`);
  }
  assert.ok(sawPrimaryFloor, "mobile .m-primary sets a height floor");
});

test("D-REV14-14 first visit keeps Legal and stays compact", () => {
  const banner = read("src/components/storage-banner.tsx");
  assert.match(banner, /storeLead/);
  assert.match(banner, /legalHref\("cookies"/);
  assert.match(banner, /legalHref\("privacidad"/);
  assert.match(banner, /data-legal="cookies"/);
  assert.match(banner, /data-legal="privacidad"/);
  assert.match(banner, /readVisitCompact/);
  const first = banner.slice(banner.indexOf("compact ? t(\"storeTitle\")"), banner.indexOf("storeMin"));
  assert.match(first, /storeLead/);
  assert.match(first, /legalCookies/);
  assert.match(first, /legalPrivacy/);
  const firstLead = banner.slice(banner.indexOf("<p className"), banner.indexOf("{compact ? t(\"storeTitle\")"));
  assert.match(firstLead, /text-sm/);
  assert.match(firstLead, /leading-tight/);
  assert.match(banner, /compact \? t\("storeTitle"\) : t\("storeLead"\)/);
  const css = read("src/styles.css");
  assert.match(css, /#storage-banner:not\(\[data-compact\]\)/);
  assert.match(css, /html:has\(#storage-banner\) \.globe-cta\.is-pinned/);
  const copy = read("src/lib/i18n.ts");
  assert.equal((copy.match(/\bstoreLead:/g) || []).length, 3);
  assert.match(copy, /storeLead: "La elección se guarda aquí\. Caché y apodo solo si aceptás\. Sin cookies de publicidad\."/);
  assert.match(copy, /storeLead: "This choice is stored here\. Map cache and nick only if you accept\. No ad cookies\."/);
  assert.match(copy, /storeLead: "A escolha fica aqui\. Cache e apelido só se você aceitar\. Sem cookies de publicidade\."/);
});

test("D-LABIF robots noindex", () => {
  assert.match(read("src/lib/seo.ts"), /noindex,follow/);
  assert.match(read("src/routes/__root.tsx"), /robotsFor/);
  assert.match(read("src/components/seo-head.tsx"), /robotsFor/);
  assert.match(read("deploy/Caddyfile"), /path \/LICENSE \/humans.txt \/labif/);
  assert.match(read("server/middleware/robots-tag.ts"), /X-Robots-Tag/);
});

test("price chart keyboard pans and zooms when focused", () => {
  const chart = read("src/components/dashboard/price-chart.tsx");
  assert.match(chart, /onKeyDown/);
  assert.match(chart, /ArrowLeft/);
  assert.match(chart, /chartKeys/);
  const copy = read("src/lib/i18n.ts");
  assert.match(copy, /Flechas recorren/);
  assert.match(copy, /Shift\+arrows pan/);
  assert.match(copy, /Setas percorrem/);
  assert.match(chart, /e\.shiftKey/);
  assert.match(copy, /Ver datos/);
  assert.match(copy, /View data/);
  assert.match(copy, /Ver dados/);
  assert.match(copy, /Ajustar al precio/);
  assert.match(copy, /Fit to price/);
  assert.match(copy, /Ajustar ao preço/);
});

test("primary tabs and hub tabs are data, and the mobile footer is not fixed", () => {
  const head = read("src/components/site-header.tsx");
  assert.match(head, /data-tab=\{item\.id\}/);
  assert.match(head, /data-destinos=\{/);
  const hub = read("src/components/dashboard/hub-index.tsx");
  assert.match(hub, /data-tab=\{item\.id\}/);
  assert.match(hub, /href=\{`#\$\{item\.hash\}`\}/);
  const desk = deskSrc();
  assert.match(desk, /items=\{COMMUNITY_HUB\}/);
  assert.match(desk, /items=\{MARKET_HUB\}/);
  assert.deepEqual(
    COMMUNITY_HUB.map((n) => n.id),
    ["anuncios", "eventos", "experiencias", "feed"],
  );
  const footer = head.slice(head.indexOf("data-site-footer"), head.indexOf("</footer>"));
  assert.doesNotMatch(footer, /(?:^|[\s"'])fixed(?:[\s"']|$)/);
  const feet = siteFootRules(read("src/styles.css"));
  const mobile = feet.filter((rule) => /width\s*<\s*40rem/.test(rule.query));
  assert.ok(mobile.length >= 1, "mobile query sets the footer position");
  for (const rule of mobile) {
    assert.equal(rule.position, "static");
    assert.notEqual(rule.position, "fixed");
  }
  const copy = read("src/lib/i18n.ts");
  assert.match(copy, /Comercio, comunidad, ciudad o economía circular/);
  assert.match(copy, /Shop, community, city or circular economy/);
  assert.match(copy, /Comércio, comunidade, cidade ou economia circular/);
  assert.match(read("src/components/map/map-search.tsx"), /data-search-ph/);
});

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

/** Cuerpos de reglas cuyo selector incluye `selector`. */
function cssRuleBodies(css, selector) {
  const src = stripCssComments(css);
  const found = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(src))) {
    const sels = m[1].split(",").map((part) => part.trim());
    if (sels.includes(selector)) found.push(m[2]);
  }
  return found;
}

function cssProp(body, name) {
  const m = new RegExp(`${name}\\s*:\\s*([^;]+)`).exec(body);
  return m ? m[1].trim() : "";
}

function cssLengthPx(value) {
  const m = /^(-?[\d.]+)(px|rem)$/.exec(String(value).trim());
  if (!m) return Number.NaN;
  const n = Number(m[1]);
  return m[2] === "rem" ? n * 16 : n;
}

function cssVarHex(css, name) {
  const m = new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`).exec(css);
  return m ? m[1] : "";
}

function channel(hex, start) {
  const c = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function contrastOnWhite(hex) {
  const L = 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);
  return 1.05 / (L + 0.05);
}

test("phase 1-C header targets, language menu and sin nota contrast", () => {
  const head = read("src/components/site-header.tsx");
  assert.match(head, /LANGUAGES\.map/);
  assert.match(head, /data-cta="sumate"/);
  assert.match(head, /data-lang-select/);
  assert.match(head, /data-lang-buttons/);
  assert.match(head, /aria-haspopup="listbox"/);
  assert.match(head, /aria-expanded=\{open\}/);
  assert.match(head, /aria-label=\{t\("langAria"\)\}/);
  assert.match(head, /setLang\(/);
  assert.match(head, /sm:hidden/);
  assert.match(head, /sm:inline-flex/);
  assert.match(head, /min-h-11/);
  assert.match(head, /min-h-12/);
  assert.match(head, /text-sm/);
  assert.doesNotMatch(head, /matchMedia/);
  const controls = head.slice(
    head.indexOf("function LangSwitch"),
    head.indexOf("function FooterAnchor"),
  );
  assert.doesNotMatch(controls, /text-\[11px\]/);
  assert.doesNotMatch(controls, /text-\[0\.7rem\]/);
  assert.match(controls, /data-cta="sumate"[\s\S]{0,280}min-h-11/);
  assert.match(controls, /data-tab=\{item\.id\}[\s\S]{0,500}min-h-12/);
  const css = read("src/styles.css");
  const headerTargets = [
    { selector: '.site-head [data-cta="sumate"]', minPx: 44 },
    { selector: ".site-head [data-lang-select]", minPx: 44 },
    { selector: ".site-head [data-lang-buttons] button", minPx: 44 },
    { selector: ".site-head nav a[data-tab]", minPx: 48 },
  ];
  for (const target of headerTargets) {
    const bodies = cssRuleBodies(css, target.selector);
    assert.ok(bodies.length >= 1, `${target.selector} has a rule`);
    for (const body of bodies) {
      const minH = cssLengthPx(cssProp(body, "min-height"));
      const font = cssLengthPx(cssProp(body, "font-size"));
      assert.ok(minH >= target.minPx, `${target.selector} min-height ${minH} < ${target.minPx}`);
      assert.ok(font >= 14, `${target.selector} font-size ${font} < 14`);
    }
  }
  assert.match(GRADE_HEX.nueva, /^#[0-9a-fA-F]{6}$/);
  assert.ok(contrastOnWhite(GRADE_HEX.nueva) >= 4.5, `contrast ${contrastOnWhite(GRADE_HEX.nueva)}`);
  const muted = cssVarHex(css, "--color-muted");
  assert.ok(muted, "--color-muted");
  assert.equal(GRADE_HEX.nueva.toLowerCase(), muted.toLowerCase());
  const cssGrade = {
    baja: cssVarHex(css, "--color-grade-low"),
    media: cssVarHex(css, "--color-grade-mid"),
    alta: cssVarHex(css, "--color-grade-high"),
  };
  for (const band of ["baja", "media", "alta"]) {
    const hex = GRADE_HEX[band];
    assert.match(hex, /^#[0-9a-fA-F]{6}$/, `GRADE_HEX.${band}`);
    assert.ok(contrastOnWhite(hex) >= 4.5, `${band} ${contrastOnWhite(hex)}`);
    assert.ok(cssGrade[band], `--color-grade for ${band}`);
    assert.equal(cssGrade[band].toLowerCase(), hex.toLowerCase());
  }
});

test("globe CTA stays with the globe section and leaves the map attribution free", () => {
  const globe = read("src/components/map/world-globe.tsx");
  const cta = read("src/components/map/globe-cta.tsx");
  const frame = read("src/components/map/globe-frame.tsx");
  const map = read("src/components/map/spend-map.tsx");
  const css = read("src/styles.css");
  const tiles = read("src/domain/map-tiles.ts");

  assert.match(globe, /data-globe-cta|<GlobeCta/);
  assert.match(globe, /t\("globeSkip"\)/);
  assert.match(globe, /t\("globeJoin"\)/);
  assert.match(cta, /m-enter/);
  assert.match(cta, /m-primary/);
  assert.match(cta, /m-secondary/);
  assert.match(cta, /IntersectionObserver/);
  assert.equal((cta.match(/<button/g) || []).length, 2);
  assert.doesNotMatch(cta.slice(0, cta.indexOf("useEffect")), /matchMedia|\bwindow\.|\bdocument\./);

  assert.match(frame, /data-globe-slot/);
  assert.match(frame, /globe-fit/);
  assert.match(frame, /t\("globeSkip"\)/);
  assert.match(frame, /t\("globeJoin"\)/);
  assert.match(css, /\.globe-fit \.globe-slot canvas/);
  assert.match(css, /position:\s*absolute/);

  assert.doesNotMatch(map, /data-globe-cta|globe-cta|is-pinned/);
  assert.match(map, /attributionControl:\s*true/);
  assert.match(tiles, /OpenFreeMap/);
  assert.match(tiles, /OSM/);
  assert.match(tiles, /BTC Map/);
  assert.doesNotMatch(css, /leaflet-control-attribution[\s\S]{0,120}display:\s*none/);

  const mobileAt = css.indexOf("@media (width < 40rem)");
  assert.ok(mobileAt > 0);
  assert.doesNotMatch(css.slice(0, mobileAt), /\.globe-cta\.is-pinned/);
  const mobile = css.slice(mobileAt);
  const pin = /\.globe-cta\.is-pinned\s*\{([^}]*)\}/.exec(mobile);
  assert.ok(pin, "mobile pins .globe-cta.is-pinned");
  assert.match(pin[1], /position:\s*fixed/);
  assert.match(pin[1], /bottom:\s*0/);
  const pinZ = /z-index:\s*(\d+)/.exec(pin[1]);
  const attrZ = /\.leaflet-bottom\.leaflet-right\s*\{[^}]*z-index:\s*(\d+)/.exec(mobile);
  assert.ok(pinZ && attrZ, "pin and attribution z-index");
  assert.ok(Number(pinZ[1]) < Number(attrZ[1]), "globe CTA stays under the map attribution");
  const mobilePrimary = cssRuleBodies(mobile, ".m-primary");
  assert.ok(mobilePrimary.length >= 1, "mobile .m-primary rule");
  let sawPrimaryFloor = false;
  for (const body of mobilePrimary) {
    const raw = cssProp(body, "min-height") || cssProp(body, "height");
    if (!raw) continue;
    sawPrimaryFloor = true;
    const minH = cssLengthPx(raw);
    assert.ok(minH >= 48, `mobile .m-primary min-height ${minH} < 48`);
  }
  assert.ok(sawPrimaryFloor, "mobile .m-primary sets a height floor");
  assert.match(mobile, /\.m-cta\.globe-cta\s*\{[^}]*padding:\s*8px 16px/);
});

test("event chips orange only when selected; load overlay holds height", () => {
  const ev = read("src/components/dashboard/network-events.tsx");
  assert.match(ev, /!platform \|\| platform === name/);
  assert.match(ev, /kind === k.key \? chipOn : chipIdle/);
  assert.match(ev, /bit-spin/);
  assert.match(ev, /min-h-\[28rem\]/);
  assert.match(ev, /pinDeskScroll/);
  assert.doesNotMatch(ev, /history\.replaceState/);
  const deskScroll = read("src/lib/desk-scroll.ts");
  assert.match(deskScroll, /export function pinDeskScroll/);
  assert.match(deskScroll, /window\.scrollY/);
  assert.match(deskScroll, /window\.scrollTo/);
  assert.match(deskScroll, /pinToken/);
  assert.doesNotMatch(deskScroll, /roomScrolls|placeInRoom|visibleDeskRoom|cancelPinDeskScroll/);
  assert.match(read("src/styles.css"), /\.chip-idle/);
  assert.match(read("src/components/dashboard/hub-index.tsx"), /chip-on/);
});

test("phase 2 footer scrolls on desktop, legal stays open, donate is 48px, mapa is a Link", () => {
  const css = read("src/styles.css");
  const feet = siteFootRules(css);
  assert.ok(feet.length >= 1);
  for (const rule of feet) {
    assert.equal(rule.position, "static", rule.query || "(base)");
    assert.notEqual(rule.position, "fixed");
  }
  const desktop = feet.filter((rule) => rule.query === "" || /width\s*>=\s*64rem/.test(rule.query));
  assert.ok(desktop.length >= 1, "desktop footer position is set");
  for (const rule of desktop) assert.equal(rule.position, "static");

  const head = read("src/components/site-header.tsx");
  const footer = head.slice(head.indexOf("data-site-footer"), head.indexOf("</footer>"));
  assert.doesNotMatch(footer, /(?:^|[\s"'])fixed(?:[\s"']|$)/);
  assert.doesNotMatch(head, /sm:h-dvh|sm:overflow-hidden/);
  assert.doesNotMatch(head, /matchMedia/);
  const shell = head.indexOf('className={cn("site-shell');
  const foot = head.indexOf("<SiteFooter");
  assert.ok(shell > 0 && foot > shell);
  assert.doesNotMatch(head.slice(shell, foot), /<footer/);

  const legalAt = footer.indexOf('data-footer-group="legal"');
  const donateAt = footer.indexOf("<ContributeQr footer");
  assert.ok(legalAt > 0 && donateAt > legalAt);
  const legal = footer.slice(legalAt, donateAt);
  assert.match(legal, /data-expanded="always"/);
  assert.match(legal, /data-footer-legal/);
  assert.doesNotMatch(legal, /aria-expanded/);
  assert.doesNotMatch(legal, /FooterDisclosure/);
  assert.doesNotMatch(legal, /\bhidden\b/);
  assert.match(head, /aria-expanded=\{open\}/);
  assert.match(head, /data-footer-disclosure/);
  assert.match(head, /data-footer-mapa=""/);
  assert.match(head, /item\.id === "mapa"/);
  assert.match(head, /withLangHref\(item\.href, search\)/);
  assert.match(head, /search=\{lang \? \{ lang \} : \{\}\}/);
  assert.match(footer, /<ContributeQr footer/);
  assert.match(read("src/components/contribute-qr.tsx"), /min-h-12/);
  assert.match(read("src/components/ui/button-group.tsx"), /role="group"/);
  assert.match(footer, /ButtonGroup/);
  const roomBodies = cssRuleBodies(css, ".site-fill .scroll-free");
  assert.ok(roomBodies.length >= 1, "site-fill rooms declare overflow");
  for (const body of roomBodies) {
    assert.equal(cssProp(body, "overflow"), "visible");
  }
  const deskScroll = read("src/lib/desk-scroll.ts");
  assert.match(deskScroll, /window\.scrollTo/);
  assert.doesNotMatch(deskScroll, /roomScrolls|overflowY|scrollHeight/);
  assert.equal(FOOTER_PROJECT_LINKS.find((link) => link.id === "mapa")?.href, "/#mapa");
  assert.equal(FOOTER_PROJECT_LINKS.find((link) => link.id === "hacia")?.href, "/#roadmap");
  assert.equal(FOOTER_COMMUNITY_LINKS.find((link) => link.id === "contacto")?.href, "/#contacto");
  assert.equal(FOOTER_COMMUNITY_LINKS.find((link) => link.id === "aportes")?.href, "/#aportes");
});
