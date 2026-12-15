import assert from "node:assert/strict";
import { test } from "node:test";
import {
  langFromLocation,
  langFromQuery,
  langIsExplicit,
  pickLang,
  resolveClientLang,
  retainLangSearch,
  withLangHref,
} from "./locale.ts";

test("langFromQuery reads ?lang= and objects", () => {
  assert.equal(langFromQuery("?lang=pt"), "pt");
  assert.equal(langFromQuery("lang=en"), "en");
  assert.equal(langFromQuery({ lang: "es" }), "es");
  assert.equal(langFromQuery({ lang: ["pt"] }), "pt");
  assert.equal(langFromQuery(new URLSearchParams("lang=en")), "en");
  assert.equal(langFromQuery("https://bitacorabtc.org/?lang=pt"), "pt");
  assert.equal(langFromQuery("?lang=fr"), null);
  assert.equal(langFromQuery(""), null);
  assert.equal(langFromLocation({ searchStr: "?lang=en" }), "en");
  assert.equal(langFromLocation({ search: { lang: "pt" } }), "pt");
  assert.equal(langFromLocation({ url: "https://bitacorabtc.org/?lang=en" }), "en");
  assert.equal(langFromLocation({}), "es");
});

test("pickLang and retainLangSearch keep ?lang= for SSR", () => {
  assert.equal(pickLang("", {}, "?lang=pt"), "pt");
  assert.equal(pickLang("https://bitacorabtc.org/?lang=en"), "en");
  assert.equal(pickLang(null, undefined, ""), "es");
  assert.equal(langIsExplicit("?lang=pt"), true);
  assert.equal(langIsExplicit(""), false);
  assert.deepEqual(retainLangSearch({ lang: "pt", extra: 1 }), { lang: "pt" });
  assert.deepEqual(retainLangSearch({}), {});
});

test("withLangHref keeps ?lang= on internal footer targets", () => {
  assert.equal(withLangHref("/mapa", "?lang=pt"), "/mapa?lang=pt");
  assert.equal(withLangHref("/mapa", { lang: "en" }), "/mapa?lang=en");
  assert.equal(withLangHref("/#datos", "?lang=pt"), "/?lang=pt#datos");
  assert.equal(withLangHref("/#soberania", "lang=en"), "/?lang=en#soberania");
  assert.equal(withLangHref("/#aportes", "?lang=pt"), "/?lang=pt#aportes");
  assert.equal(withLangHref("/#roadmap", "?lang=pt"), "/?lang=pt#roadmap");
  assert.equal(withLangHref("/#contacto", { lang: "pt" }), "/?lang=pt#contacto");
  assert.equal(withLangHref("#roadmap", "?lang=pt"), "/?lang=pt#roadmap");
  assert.equal(withLangHref("#contacto", "?lang=en"), "/?lang=en#contacto");
  assert.equal(withLangHref("/mapa", ""), "/mapa");
  assert.equal(withLangHref("/#datos", ""), "/#datos");
  assert.equal(
    withLangHref("https://t.me/+hdBuy78MUuZiYjhh", "?lang=pt"),
    "https://t.me/+hdBuy78MUuZiYjhh",
  );
  assert.equal(
    withLangHref("mailto:privacy@bitacorabtc.org", "?lang=pt"),
    "mailto:privacy@bitacorabtc.org",
  );
});

test("D-418 / without ?lang= stays es even if storage would say otherwise", () => {
  assert.equal(resolveClientLang(""), "es");
  assert.equal(resolveClientLang("?foo=1"), "es");
  assert.equal(resolveClientLang("?lang=pt"), "pt");
  assert.equal(resolveClientLang("?lang=en"), "en");
});
