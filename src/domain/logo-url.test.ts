import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { imgSrc, logoHrefOk, logoUrl } from "./map-csv.ts";

const VALID_BTCMAP = "https://static.btcmap.org/images/communities/bitcoin-cordoba.jpg";
const VALID_REMOTE = "https://cdn.example/logo.jpg";
const VALID_FBCDN =
  "https://scontent.fsjo14-1.fna.fbcdn.net/v/t39.30808-6/474135437_1822952128459100_1678397663967712036_n.jpg?_nc_cat=107&oh=00_AYDz";
const VALID_TELEGRAM =
  "https://cdn4.cdn-telegram.org/file/J3uAZ77v6FJNzWKg3_b3aKQwm-pwCl794rfwBpS4uQhIenF5hGoBp3eqmCdqyuF-mzYALbdjphcyXdlwXpzBwJEGhfnDouYb5rNafb_xW_2z3V18yw-FYPMjRDyNw0EN3dW_eKPq23Sglp24DsYC78h2GOSo9A2GhBgtIPdnMqPrViaf2bpDCU_wKK7DbN6D--FMPSX_WP-06ND3ajxW8-fpm98jF19xBJxi9FAIEvdqgFKYtpeSAQCWAUqkmNi7TKGnyN0kfGI2m7JmM8fPdCk_JqSxuKs7whgkUZ202oev8sQj3whooJz8g9dRWMR6a_ncpI-SvbX6SUxD2rtepA.jpg";
const VALID_WIKI = "https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Bitcoin.svg/330px-Bitcoin.svg.png";
const EMPTY_COMMUNITIES = "https://static.btcmap.org/images/communities/";
const BROKEN_QUOTE = "https://'/";

test("D-VIVO-04 rejects empty, quoted, and directory logo URLs before a request", () => {
  assert.equal(logoUrl(""), "");
  assert.equal(logoUrl("   "), "");
  assert.equal(imgSrc(""), "");
  assert.equal(imgSrc("   "), "");

  assert.equal(logoUrl(BROKEN_QUOTE), "");
  assert.equal(imgSrc(BROKEN_QUOTE), "");
  assert.equal(logoUrl("https://'/"), "");
  assert.equal(logoUrl('https://"/'), "");

  assert.equal(logoUrl(EMPTY_COMMUNITIES), "");
  assert.equal(imgSrc(EMPTY_COMMUNITIES), "");

  assert.equal(logoUrl("Bitcoin.svg"), "");
  assert.equal(imgSrc("Bitcoin.svg"), "");
  assert.equal(logoUrl("Flag_of_Bendigo"), "");
  assert.equal(imgSrc("Flag_of_Bendigo"), "");
  assert.equal(logoUrl("https://bitcoin.svg/"), "");
  assert.equal(logoUrl("https://flag_of_bendigo/"), "");
});

test("D-VIVO-04 keeps valid image URLs and still proxies remote hosts through /logo", () => {
  assert.equal(logoUrl(VALID_BTCMAP), VALID_BTCMAP);
  assert.equal(imgSrc(VALID_BTCMAP), VALID_BTCMAP);

  assert.equal(logoUrl(VALID_REMOTE), VALID_REMOTE);
  assert.equal(imgSrc(VALID_REMOTE), `/logo?u=${encodeURIComponent(VALID_REMOTE)}`);

  assert.equal(logoUrl("/logos/conciencia-bitcoin.png"), "/logos/conciencia-bitcoin.png");
  assert.equal(imgSrc("/logos/conciencia-bitcoin.png"), "/logos/conciencia-bitcoin.png");

  assert.equal(logoUrl(VALID_FBCDN), VALID_FBCDN);
  assert.match(imgSrc(VALID_FBCDN), /^\/logo\?u=/);

  assert.equal(logoUrl(VALID_TELEGRAM), VALID_TELEGRAM);
  assert.match(imgSrc(VALID_TELEGRAM), /^\/logo\?u=/);

  assert.equal(logoUrl(VALID_WIKI), VALID_WIKI);
  assert.match(imgSrc(VALID_WIKI), /^\/logo\?u=/);

  assert.equal(logoUrl("cdn.example/logo.png"), "https://cdn.example/logo.png");
  assert.equal(logoHrefOk(new URL(VALID_REMOTE)), true);
  assert.equal(logoHrefOk(new URL(BROKEN_QUOTE)), false);
  assert.equal(logoHrefOk(new URL(EMPTY_COMMUNITIES)), false);
});

test("D-VIVO-04 keeps data images and URLs whose path has a space or apostrophe", () => {
  const data = "data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==";
  const dataSpaced = "data:image/jpeg;base64, /9j/4AAQSkZJRg==";
  assert.equal(logoUrl(data), data);
  assert.equal(imgSrc(data), data);
  assert.equal(logoUrl(dataSpaced), dataSpaced);
  assert.equal(imgSrc(dataSpaced), dataSpaced);

  assert.equal(logoUrl("https://example.com/foo bar.png"), "https://example.com/foo%20bar.png");
  assert.equal(imgSrc("https://example.com/foo bar.png"), `/logo?u=${encodeURIComponent("https://example.com/foo%20bar.png")}`);
  assert.equal(logoUrl("https://example.com/foo's.png"), "https://example.com/foo's.png");
  assert.equal(imgSrc("https://example.com/foo's.png"), `/logo?u=${encodeURIComponent("https://example.com/foo's.png")}`);
  assert.equal(logoHrefOk(new URL("https://example.com/foo's.png")), true);
  assert.equal(logoUrl(BROKEN_QUOTE), "");
  assert.equal(imgSrc(BROKEN_QUOTE), "");
});

test("D-VIVO-04 /logo rejects broken hrefs before DNS or fetch and keeps SSRF checks", () => {
  const route = readFileSync(new URL("../../server/routes/logo.get.ts", import.meta.url), "utf8");
  assert.match(route, /logoHrefOk/);
  assert.match(route, /if \(!logoHrefOk\(u\)\) return ""/);
  assert.match(route, /if \(!isPublicHttp\(u\.toString\(\)\)\) return ""/);
  assert.match(route, /urlResolvesPublic/);
  assert.match(route, /fetchPublicImage/);
  assert.match(route, /prepare: unwrap/);
  const unwrapAt = route.indexOf("function unwrap");
  const handlerAt = route.indexOf("export default defineEventHandler");
  const hrefOkAt = route.indexOf("logoHrefOk", unwrapAt);
  const publicAt = route.indexOf("isPublicHttp", unwrapAt);
  const resolveAt = route.indexOf("urlResolvesPublic", handlerAt);
  assert.ok(unwrapAt >= 0 && hrefOkAt > unwrapAt && publicAt > hrefOkAt);
  assert.ok(resolveAt > handlerAt);
  assert.doesNotMatch(route, /\bfetch\s*\(/);
});
