import { getRequest } from "@tanstack/react-start/server";
import { createServerFn } from "@tanstack/react-start";
import {
  readCancelCommunityPin,
  readCancelExperience,
  readCancelListingPatch,
  readCancelMapListing,
  readCityFrame,
  readCommunityFeed,
  readDeskExtras,
  readGuidePath,
  readMarket,
  readMerchant,
  readMerchants,
  readNearbyAddress,
  readNetworkEvents,
  readPulse,
  readReverseAddress,
  readSaveMapCsv,
  readSearchAddress,
  readSearchMap,
  readSearchVouchCommunities,
  readSendContact,
  readSubmitCommunityPin,
  readSubmitExperience,
  readSubmitListingPatch,
  readSubmitMapListing,
  readVerifyCommunityPin,
  readVerifyExperience,
  readVerifyListingPatch,
  readVerifyMapListing,
} from "./server-fn-input";
import type { Community, CommunityFeed, DeskExtras, EtfFlowPayload, EventBoardPage, MarketPayload, MarketTick, MerchantPlace, OnchainPayload, PulsePayload, ShopPin } from "@/domain";
import type { GlobeStats } from "@/domain/globe";
import { fetchLiveMarket, fetchTick } from "./compose";
import { fetchClarity, fetchEtfFlows, fetchFearGreed, fetchLiquidity, fetchOnchain, fetchOnchainLive, fetchPulse } from "./extra-feeds";
import { upcomingEventHtml, type EventHtmlRow } from "@/domain/event-html";
import { withLastKnown, readLast } from "./last-known.server";
import { fetchBtcCommunities, fetchMerchant, fetchMerchants, searchCities, searchCommunities, searchMerchants } from "./btc-map";
import { clearGlobeStatsCache, fetchGlobeStats } from "./globe-stats";
import { fetchCommunityFeed } from "./community-feed";
import { fetchNetworkEvents } from "./events";
import { nominatimCity, type CityFrame } from "./geo";
import { searchStreets, reverseStreet, nearbyStreets, type StreetHit } from "./address";
import { fetchGuidePath, type GuidePath } from "./osrm";
import { pickGuideMode, type GuideMode, type GuideStep } from "@/domain/guide";
import { buildEventBoard } from "@/domain/event-board";
import { loadMapCsvText, saveMapCsvText, savePublicMapCsv, deleteUnverifiedMapRow } from "./map-csv-io";
import { loadPins, savePins, replacePins } from "./pins-io";
import { loadExperiences, saveExperiences, replaceExperiences, countPendingExperiences } from "./experience-io";
import { loadPatches, savePatch, replacePatches, countPendingPatches, saveContactTicket } from "./patches-io";
import { scrapeShowsToken } from "./pin-verify";
import { enqueuePendingMap, enqueuePendingPins } from "./pin-queue";
import { persistContact, MAIL_RE, mailboxDomainOk, contactRelay, forwardFormSubmit, forwardAck, contactCapped } from "./contact-mail";
import { atLimit, clientKey, hashClientIp, peerFromHeaders, tooMany } from "./rate-limit";
import { acceptCommunityPin, acceptMapListing } from "./carga-accept";
import { recordConsent } from "./consent-log";
import { isPublicHttp } from "./safe-fetch";
import { issueCaptchaTicket, consumeCaptchaTicket } from "./captcha-ticket";
import { makePinToken, pinAlive, PIN_TTL_MS, type CommunityPin } from "@/domain/community-pins";
import { cleanExperience, experienceOnBoard, experiencePublic, type Experience } from "@/domain/experience";
import { applyListingPatch, proposeListingPatch } from "@/application/map-listings";
import { makeContactTicket, PATCH_TTL_MS, patchAlive } from "@/domain/listing-patch";
import { logoUrl, parseMapCsv, socialsFromCsv, stringifyMapCsv, stringifyMapCsvPublic } from "@/domain/map-csv";
import { mergeLiveFees } from "@/domain/fees";
import { localeOf, translateFeed, translateNews } from "./translate";
import { editProofCanStart, editProofGate } from "@/domain/edit-proof";
import { communityVouchProofGate, communityVouchStartGate, listingIsMerchant } from "@/domain/community-vouch";
import { normalizeProofUrl, cargaVerifyGate, proofOnDeclaredMedium } from "@/domain/verify";
import { linksAlreadyOnListing } from "./listing-links";
import { resolveVouchCommunity, searchVouchCommunityRows } from "./vouch-communities";
import { rewriteDataLogo } from "./logo-exif";
import { addRepasoCount, readRepasoCount } from "./repaso-count";

export const getMarket = createServerFn({ method: "POST" })
  .validator(readMarket)
  .handler(async ({ data }): Promise<MarketPayload> => {
    return await fetchLiveMarket(data.range, data.liq);
  });

export const getDeskExtras = createServerFn({ method: "POST" })
  .validator(readDeskExtras)
  .handler(async ({ data }): Promise<DeskExtras> => {
    const [onchain, clarity, fearGreed, liquidity, pulse] = await Promise.all([
      withLastKnown(
        "onchain",
        async () => {
          const d = await fetchOnchain(data.range);
          return mergeLiveFees(d, readLast<OnchainPayload>("onchain")?.data);
        },
        (d) => d.height > 0 || d.hashSeries.length > 0,
      ).catch(() => null),
      withLastKnown("clarity", fetchClarity, (d) => Number.isFinite(d.yes)).catch(() => null),
      withLastKnown("fear-greed", fetchFearGreed, (d) => Number.isFinite(d.value)).catch(() => null),
      withLastKnown("liquidity", fetchLiquidity, (d) => d.price > 0).catch(() => null),
      withLastKnown("pulse", fetchPulse, (d) => d.news.length > 0 || d.trends.length > 0).catch(() => null),
    ]);
    return { onchain, clarity, fearGreed, liquidity, pulse };
  });

export const getTick = createServerFn({ method: "POST" }).handler(async (): Promise<MarketTick> => {
  return await fetchTick();
});

export const getWalletFx = createServerFn({ method: "POST" }).handler(async () => {
  const { loadWalletFx } = await import("./wallet-fx");
  return await loadWalletFx();
});

export const getOnchainLive = createServerFn({ method: "POST" }).handler(async (): Promise<Partial<OnchainPayload>> => {
  return await withLastKnown(
    "onchain-live",
    async () => {
      const live = await fetchOnchainLive();
      return mergeLiveFees(live, readLast<Partial<OnchainPayload>>("onchain-live")?.data);
    },
    (d) => Boolean(d.height) || d.feeFast != null,
  );
});

export const getEtfFlows = createServerFn({ method: "POST" }).handler(async (): Promise<EtfFlowPayload | null> => {
  try {
    return await withLastKnown("etf-cryptokeyhole", fetchEtfFlows, (d) => d.series.length > 0 || d.lastUsdM !== 0);
  } catch {
    return null;
  }
});

export const getPulse = createServerFn({ method: "POST" })
  .validator(readPulse)
  .handler(async ({ data }): Promise<PulsePayload> => {
    const raw = await withLastKnown("pulse", () => fetchPulse(data?.lang), (d) => d.news.length > 0 || d.trends.length > 0);
    const lang = localeOf(data?.lang);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12_000);
    try {
      const { rows, status } = await translateNews(raw.news, lang, ctrl.signal);
      return { ...raw, news: rows, translate: { status } };
    } catch {
      return { ...raw, translate: { status: "off" } };
    } finally {
      clearTimeout(timer);
    }
  });

export const getGlobeStats = createServerFn({ method: "POST" }).handler(async (): Promise<GlobeStats> => {
  try {
    return await fetchGlobeStats();
  } catch {
    return { world: { shops: 0, comms: 0, events: 0, cities: 0, circular: 0 }, latam: { shops: 0, comms: 0, events: 0, cities: 0, circular: 0 }, countries: [], points: [], overlay: [], asOf: Date.now() };
  }
});

export const getRepasoCount = createServerFn({ method: "POST" }).handler(async (): Promise<number> => readRepasoCount());

export const bumpRepasoCount = createServerFn({ method: "POST" }).handler(async (): Promise<number> => {
  if (tooMany(clientKey("repaso"), 4, 24 * 60 * 60_000)) return readRepasoCount();
  return addRepasoCount();
});

export const getBtcCommunities = createServerFn({ method: "POST" }).handler(async (): Promise<Community[]> => {
  try {
    return await fetchBtcCommunities();
  } catch {
    return [];
  }
});

export const getMerchants = createServerFn({ method: "POST" })
  .validator(readMerchants)
  .handler(async ({ data }): Promise<ShopPin[]> => {
    try {
      return await fetchMerchants(data);
    } catch {
      return [];
    }
  });

export const getMerchant = createServerFn({ method: "POST" })
  .validator(readMerchant)
  .handler(async ({ data }): Promise<MerchantPlace | null> => {
    try {
      return await fetchMerchant(data.id);
    } catch {
      return null;
    }
  });

export const searchMap = createServerFn({ method: "POST" })
  .validator(readSearchMap)
  .handler(async ({ data }): Promise<{ places: MerchantPlace[]; communities: Community[]; cities: { label: string; lat: number; lon: number }[] }> => {
    const q = data.q.trim();
    const [places, communities, cities] = await Promise.all([searchMerchants(q), searchCommunities(q), searchCities(q)]);
    return { places, communities, cities };
  });

export const searchVouchCommunities = createServerFn({ method: "POST" })
  .validator(readSearchVouchCommunities)
  .handler(async ({ data }): Promise<{ id: string; name: string; list: string }[]> => {
    if (tooMany(clientKey("vouch-q"), 80, 60 * 60_000) || tooMany("vouch-q:global", 800, 60 * 60_000)) return [];
    try {
      return await searchVouchCommunityRows(data?.q || "");
    } catch {
      return [];
    }
  });

export const getCommunityFeed = createServerFn({ method: "POST" })
  .validator(readCommunityFeed)
  .handler(async ({ data }): Promise<CommunityFeed> => {
    const raw = await fetchCommunityFeed();
    const lang = localeOf(data?.lang);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12_000);
    try {
      const { rows } = await translateFeed(raw.posts, lang, ctrl.signal);
      const posts = raw.posts.map((p, i) => {
        const tr = rows[i];
        return tr ? { ...p, title: tr.title || p.title, body: tr.body || p.body } : p;
      });
      return { ...raw, posts };
    } catch {
      return raw;
    } finally {
      clearTimeout(timer);
    }
  });

export const getNetworkEvents = createServerFn({ method: "POST" })
  .validator(readNetworkEvents)
  .handler(async ({ data }): Promise<EventBoardPage> => {
    const raw = await withLastKnown("events", fetchNetworkEvents, (d) => d.events.length > 0);
    return buildEventBoard(raw.events, data, { asOf: raw.asOf, sources: raw.sources });
  });

export const getEventHtml = createServerFn({ method: "POST" }).handler(async (): Promise<EventHtmlRow[]> => {
  const snap = readLast<EventHtmlRow[]>("events-html");
  if (!snap || !Array.isArray(snap.data)) return [];
  return upcomingEventHtml(snap.data);
});

export const getCityFrame = createServerFn({ method: "POST" })
  .validator(readCityFrame)
  .handler(async ({ data }): Promise<CityFrame> => {
    if (tooMany(clientKey("geo"), 40, 60 * 60_000) || tooMany("geo:global", 240, 60 * 60_000)) {
      return { lat: data.lat, lon: data.lon, south: data.lat - 0.14, north: data.lat + 0.14, west: data.lon - 0.18, east: data.lon + 0.18, label: "" };
    }
    return await nominatimCity(data.lat, data.lon, data.zoom ?? 10);
  });

export const searchAddress = createServerFn({ method: "POST" })
  .validator(readSearchAddress)
  .handler(async ({ data }): Promise<StreetHit[]> => {
    // Autocompletar pega más que reverse/nearby: bucket aparte para no dejar la lista vacía.
    if (tooMany(clientKey("addr-q"), 400, 60 * 60_000) || tooMany("addr-q:global", 4000, 60 * 60_000)) return [];
    const near =
      Number.isFinite(data.lat) && Number.isFinite(data.lon) ? { lat: Number(data.lat), lon: Number(data.lon) } : null;
    return await searchStreets(data.q, data.lang || "es", near);
  });

export const reverseAddress = createServerFn({ method: "POST" })
  .validator(readReverseAddress)
  .handler(async ({ data }): Promise<StreetHit | null> => {
    if (tooMany(clientKey("addr-geo"), 80, 60 * 60_000) || tooMany("addr-geo:global", 800, 60 * 60_000)) return null;
    return await reverseStreet(data.lat, data.lon, data.lang || "es");
  });

export const nearbyAddress = createServerFn({ method: "POST" })
  .validator(readNearbyAddress)
  .handler(async ({ data }): Promise<StreetHit[]> => {
    if (tooMany(clientKey("addr-geo"), 80, 60 * 60_000) || tooMany("addr-geo:global", 800, 60 * 60_000)) return [];
    return await nearbyStreets(data.lat, data.lon, data.lang || "es");
  });

export const getGuidePath = createServerFn({ method: "POST" })
  .validator(readGuidePath)
  .handler(async ({ data }): Promise<{ path: GuidePath; mode: GuideMode; steps: GuideStep[]; distance: number; duration: number } | null> => {
    if (tooMany(clientKey("route"), 30, 60 * 60_000) || tooMany("route:global", 200, 60 * 60_000)) return null;
    const from = { lat: data.fromLat, lon: data.fromLon };
    const to = { lat: data.toLat, lon: data.toLon };
    if (![from.lat, from.lon, to.lat, to.lon].every(Number.isFinite)) return null;
    const mode = pickGuideMode(from, to);
    const route = await fetchGuidePath(from, to, mode);
    return {
      path: route.path.length >= 2 ? route.path : [from, to],
      mode: route.mode,
      steps: route.steps,
      distance: route.distance,
      duration: route.duration,
    };
  });

export const getMapCsv = createServerFn({ method: "POST" }).handler(async (): Promise<string> => {
  const text = await loadMapCsvText();
  try {
    const rows = parseMapCsv(text);
    const pending = rows
      .filter((r) => (r.id.startsWith("local:") || r.id.startsWith("c:")) && r.token && !r.verifiedAt)
      .map((r) => r.id);
    enqueuePendingMap(pending);
    return stringifyMapCsvPublic(rows);
  } catch {
    /* queue optional */
  }
  return stringifyMapCsvPublic(parseMapCsv(text));
});

export const issueCaptcha = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ id: string; code: string; salt: string; bits: number } | null> => {
    return issueCaptchaTicket();
  },
);

function voterWho() {
  try {
    return hashClientIp(peerFromHeaders(getRequest().headers));
  } catch {
    return "";
  }
}

export const saveMapCsv = createServerFn({ method: "POST" })
  .validator(readSaveMapCsv)
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    if (tooMany(clientKey("csv"), 6, 60 * 60_000)) return { ok: false };
    if (!consumeCaptchaTicket(data.captchaId || "", data.captcha || "", data.hp || "", data.captchaNonce || "")) return { ok: false };
    const ok = await savePublicMapCsv(data.csv, voterWho());
    if (ok) clearGlobeStatsCache();
    return { ok };
  });

export const submitMapListing = createServerFn({ method: "POST" })
  .validator(readSubmitMapListing)
  .handler(async ({ data }) => acceptMapListing(data));

export const cancelMapListing = createServerFn({ method: "POST" })
  .validator(readCancelMapListing)
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    const token = (data.token || "").trim();
    if (!token || !data.id) return { ok: false, error: "token" };
    const gone = await deleteUnverifiedMapRow(data.id, token);
    if (gone === "live") return { ok: false, error: "live" };
    if (gone === "token") return { ok: false, error: "token" };
    return { ok: true };
  });

async function storedLogo(raw: string) {
  const next = logoUrl(await rewriteDataLogo(raw));
  if (!next) return "";
  if (next.startsWith("data:")) return next.slice(0, 120_000);
  return next.slice(0, 500);
}

function safeHttp(raw: string) {
  let u = raw.trim();
  if (u && !/^https?:\/\//i.test(u)) u = `https://${u}`;
  if (!isPublicHttp(u)) return "";
  try {
    return new URL(u).toString();
  } catch {
    return "";
  }
}

export const getCommunityPins = createServerFn({ method: "POST" }).handler(async (): Promise<CommunityPin[]> => {
  try {
    const rows = await loadPins();
    enqueuePendingPins(rows.filter((p) => !p.verified && p.proof && Date.now() - p.created < PIN_TTL_MS).map((p) => p.id));
    return rows
      .filter((p) => pinAlive(p))
      .slice(0, 48)
      .map((p) => ({ ...p, token: "" }));
  } catch {
    return [];
  }
});

export const submitCommunityPin = createServerFn({ method: "POST" })
  .validator(readSubmitCommunityPin)
  .handler(async ({ data }) => acceptCommunityPin(data));

export const verifyCommunityPin = createServerFn({ method: "POST" })
  .validator(readVerifyCommunityPin)
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    if (tooMany(clientKey("pin-verify-burst"), 5, 5_000)) return { ok: false, error: "rate" };
    if (tooMany(clientKey("pin-verify"), 12, 60 * 60_000)) return { ok: false, error: "rate" };
    if (tooMany("pin-verify:global", 80, 60 * 60_000)) return { ok: false, error: "rate" };
    const rows = await loadPins();
    const pin = rows.find((p) => p.id === data.id);
    if (!pin) return { ok: false, error: "missing" };
    if ((data.proof || "").trim()) {
      const n = normalizeProofUrl(data.proof || "");
      if ("error" in n) return { ok: false, error: n.error };
      const proof = safeHttp(n.url);
      if (!proof) return { ok: false, error: "proof" };
      pin.proof = proof;
    }
    if (!pin.proof) return { ok: false, error: "need" };
    if (!proofOnDeclaredMedium(pin.proof, (pin.links || []).map((url) => ({ url })))) {
      return { ok: false, error: "medium" };
    }
    const hit = await scrapeShowsToken(pin.proof, pin.token);
    if (!hit) {
      const ig = /instagram\.com/i.test(pin.proof);
      return { ok: false, error: ig ? "instagram" : "proof" };
    }
    pin.verified = true;
    pin.verifiedAt = Date.now();
    await savePins(rows);
    return { ok: true };
  });

export const cancelCommunityPin = createServerFn({ method: "POST" })
  .validator(readCancelCommunityPin)
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    const token = (data.token || "").trim();
    if (!token) return { ok: false, error: "token" };
    const rows = await loadPins();
    const pin = rows.find((p) => p.id === data.id);
    if (!pin) return { ok: true };
    if (pin.verified) return { ok: false, error: "live" };
    if (pin.token !== token) return { ok: false, error: "token" };
    await replacePins(rows.filter((p) => p.id !== data.id));
    return { ok: true };
  });

const XP_TTL_MS = 7 * 24 * 60 * 60_000;

export const getExperiences = createServerFn({ method: "POST" }).handler(async (): Promise<Experience[]> => {
  try {
    const rows = await loadExperiences();
    return rows.filter(experienceOnBoard).slice(0, 48).map(experiencePublic);
  } catch {
    return [];
  }
});

export const submitExperience = createServerFn({ method: "POST" })
  .validator(readSubmitExperience)
  .handler(async ({ data }): Promise<{ ok: boolean; token?: string; id?: string; error?: string }> => {
    if ((data.hp || "").trim()) return { ok: true };
    if (data.consent !== true) return { ok: false, error: "consent" };
    if (!consumeCaptchaTicket(data.captchaId || "", data.captcha || "", data.hp || "", data.captchaNonce || "")) {
      return { ok: false, error: "captcha" };
    }
    const fields = cleanExperience(data);
    if ("error" in fields) return { ok: false, error: fields.error };
    if (tooMany(clientKey("xp"), 6, 60 * 60_000)) return { ok: false, error: "rate" };
    if (tooMany("xp:global", 24, 60 * 60_000)) return { ok: false, error: "rate" };
    if ((await countPendingExperiences()) >= 80) return { ok: false, error: "rate" };
    const row: Experience = {
      id: `xp:${Date.now().toString(36)}`,
      ...fields,
      proof: "",
      token: makePinToken(),
      verified: false,
      verifiedAt: 0,
      created: Date.now(),
    };
    const rows = await loadExperiences();
    const fresh = rows.filter((r) => r.verified || Date.now() - r.created < 40 * XP_TTL_MS);
    try {
      await saveExperiences([...fresh, row]);
    } catch {
      return { ok: false, error: "save" };
    }
    try {
      recordConsent(data.form || "", row.id, data.textVersion || "");
    } catch {
      /* el alta no depende del log */
    }
    return { ok: true, token: row.token, id: row.id };
  });

export const verifyExperience = createServerFn({ method: "POST" })
  .validator(readVerifyExperience)
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    if (tooMany(clientKey("xp-verify-burst"), 5, 5_000)) return { ok: false, error: "rate" };
    if (tooMany(clientKey("xp-verify"), 12, 60 * 60_000)) return { ok: false, error: "rate" };
    const rows = await loadExperiences();
    const row = rows.find((r) => r.id === data.id);
    if (!row) return { ok: false, error: "missing" };
    if ((data.proof || "").trim()) {
      const n = normalizeProofUrl(data.proof || "");
      if ("error" in n) return { ok: false, error: n.error };
      const proof = safeHttp(n.url);
      if (!proof) return { ok: false, error: "proof" };
      row.proof = proof;
    }
    if (!row.proof) return { ok: false, error: "need" };
    const hit = await scrapeShowsToken(row.proof, row.token);
    if (!hit) return { ok: false, error: /instagram\.com/i.test(row.proof) ? "instagram" : "proof" };
    row.verified = true;
    row.verifiedAt = Date.now();
    await saveExperiences(rows);
    return { ok: true };
  });

export const cancelExperience = createServerFn({ method: "POST" })
  .validator(readCancelExperience)
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    const token = (data.token || "").trim();
    if (!token) return { ok: false, error: "token" };
    const rows = await loadExperiences();
    const row = rows.find((r) => r.id === data.id);
    if (!row) return { ok: true };
    if (row.verified) return { ok: false, error: "live" };
    if (row.token !== token) return { ok: false, error: "token" };
    await replaceExperiences(rows.filter((r) => r.id !== data.id));
    return { ok: true };
  });

export const verifyMapListing = createServerFn({ method: "POST" })
  .validator(readVerifyMapListing)
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    if (tooMany(clientKey("map-verify-burst"), 5, 5_000)) return { ok: false, error: "rate" };
    if (tooMany(clientKey("map-verify"), 12, 60 * 60_000)) return { ok: false, error: "rate" };
    if (tooMany("map-verify:global", 80, 60 * 60_000)) return { ok: false, error: "rate" };
    const text = await loadMapCsvText();
    const rows = parseMapCsv(text);
    const row = rows.find((r) => r.id === data.id);
    const gate = cargaVerifyGate(row, data.token);
    if (gate !== "ok" || !row) return { ok: false, error: gate };
    const extra = socialsFromCsv(row.socials);
    let proof = "";
    if ((data.proof || "").trim()) {
      const n = normalizeProofUrl(data.proof || "");
      if ("error" in n) return { ok: false, error: n.error };
      proof = safeHttp(n.url);
      if (!proof) return { ok: false, error: "proof" };
    }
    if (!proof) return { ok: false, error: "need" };
    if (!proofOnDeclaredMedium(proof, extra)) return { ok: false, error: "medium" };
    const hit = await scrapeShowsToken(proof, row.token);
    if (!hit) return { ok: false, error: "proof" };
    row.verifiedAt = Date.now();
    await saveMapCsvText(stringifyMapCsv(rows));
    return { ok: true };
  });

export const submitListingPatch = createServerFn({ method: "POST" })
  .validator(readSubmitListingPatch)
  .handler(async ({ data }): Promise<{ ok: boolean; token?: string; id?: string; error?: string }> => {
    if ((data.hp || "").trim()) return { ok: true };
    if (data.consent !== true) return { ok: false, error: "consent" };
    const hour = 60 * 60_000;
    if (atLimit(clientKey("patch"), 6, hour) || atLimit("patch:global", 24, hour)) {
      return { ok: false, error: "rate" };
    }
    if ((await countPendingPatches()) >= 80) return { ok: false, error: "rate" };
    if (!consumeCaptchaTicket(data.captchaId || "", data.captcha || "", data.hp || "", data.captchaNonce || "")) {
      return { ok: false, error: "captcha" };
    }
    if (tooMany(clientKey("patch"), 6, hour) || tooMany("patch:global", 24, hour)) {
      return { ok: false, error: "rate" };
    }
    let proof = "";
    if ((data.proof || "").trim()) {
      const n = normalizeProofUrl(data.proof || "");
      if ("error" in n) return { ok: false, error: n.error };
      proof = safeHttp(n.url);
      if (!proof) return { ok: false, error: "links" };
    }
    const rows = parseMapCsv(await loadMapCsvText());
    const existing = rows.find((r) => r.id === data.listingId);
    const lat = Number(data.lat);
    const lon = Number(data.lon);
    const row = existing ?? {
      id: data.listingId.trim().slice(0, 80),
      tipo: data.community ? "community" as const : "shop" as const,
      name: (data.name || "").trim().slice(0, 80),
      lat,
      lon,
      address: (data.address || "").trim(),
      description: (data.description || "").trim(),
      notes: (data.notes || "").trim(),
      score: 0,
      votes: 0,
      logo: await storedLogo(data.logo || ""),
      socials: "",
      hours: "",
      pays: "",
      created: Date.now(),
      token: "",
      verifiedAt: 0,
    };
    if (!row.id || !Number.isFinite(row.lat) || !Number.isFinite(row.lon)) return { ok: false, error: "need" };
    const prior = await linksAlreadyOnListing(row.id);
    const vouchId = (data.vouchCommunityId || "").trim();
    let vouchCommunityId = "";
    let vouchedBy = "";
    if (editProofCanStart(prior)) {
      if (vouchId) return { ok: false, error: "haslinks" };
      if (proof) {
        const gate = editProofGate(proof, prior);
        if (gate !== "ok") return { ok: false, error: gate };
      }
    } else if (vouchId) {
      const vouch = await resolveVouchCommunity(vouchId);
      const start = communityVouchStartGate({
        listingId: row.id,
        tipo: row.tipo,
        community: data.community,
        merchantLinks: prior,
        vouchCommunityId: vouchId,
        communityLinks: vouch?.links,
      });
      if (start !== "ok" || !vouch) return { ok: false, error: start === "ok" ? "vouch" : start };
      vouchCommunityId = vouch.id;
      vouchedBy = vouch.name;
      if (proof) {
        const gate = communityVouchProofGate(proof, vouch.links);
        if (gate !== "ok") return { ok: false, error: gate };
      }
    } else {
      return { ok: false, error: "nolinks" };
    }
    const at = Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : undefined;
    const made = proposeListingPatch(
      row,
      {
        name: data.name,
        description: data.description,
        address: data.address,
        notes: data.notes,
        logo: data.logo === undefined ? undefined : await storedLogo(data.logo),
        hours: data.hours,
        pays: data.pays,
        socials: data.socials,
      },
      proof,
      at,
    );
    if (!made.ok) return { ok: false, error: made.error };
    if (vouchCommunityId) {
      made.patch.vouchCommunityId = vouchCommunityId;
      made.patch.vouchedBy = vouchedBy;
    }
    await savePatch(made.patch);
    try {
      recordConsent(data.form || "", made.patch.id, data.textVersion || "");
    } catch {
      /* el alta no depende del log */
    }
    return { ok: true, token: made.patch.token, id: made.patch.id };
  });

export const verifyListingPatch = createServerFn({ method: "POST" })
  .validator(readVerifyListingPatch)
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    if (tooMany(clientKey("patch-verify-burst"), 5, 5_000)) return { ok: false, error: "rate" };
    if (tooMany(clientKey("patch-verify"), 12, 60 * 60_000)) return { ok: false, error: "rate" };
    const patches = await loadPatches();
    const patch = patches.find((p) => p.id === data.id);
    if (!patch || !patchAlive(patch)) return { ok: false, error: "missing" };
    if (data.token && data.token !== patch.token) return { ok: false, error: "token" };
    if ((data.proof || "").trim()) {
      const n = normalizeProofUrl(data.proof || "");
      if ("error" in n) return { ok: false, error: n.error };
      const proof = safeHttp(n.url);
      if (!proof) return { ok: false, error: "proof" };
      patch.proof = proof;
    }
    if (!patch.proof) return { ok: false, error: "links" };
    const prior = await linksAlreadyOnListing(patch.listingId);
    const proposed = socialsFromCsv(patch.fields.socials || "");
    if (patch.vouchCommunityId) {
      if (editProofCanStart(prior) || !listingIsMerchant(patch.listingId, patch.tipo)) {
        return { ok: false, error: editProofCanStart(prior) ? "haslinks" : "notmerchant" };
      }
      const vouch = await resolveVouchCommunity(patch.vouchCommunityId);
      const gate = communityVouchProofGate(patch.proof, vouch?.links, proposed);
      if (gate !== "ok") return { ok: false, error: gate };
    } else {
      const gate = editProofGate(patch.proof, prior, proposed);
      if (gate !== "ok") return { ok: false, error: gate };
    }
    const hit = await scrapeShowsToken(patch.proof, patch.token);
    if (!hit) return { ok: false, error: "proof" };
    patch.verified = true;
    patch.verifiedAt = Date.now();
    await savePatch(patch);
    const rows = parseMapCsv(await loadMapCsvText());
    const next = applyListingPatch(rows, patch);
    await saveMapCsvText(stringifyMapCsv(next));
    clearGlobeStatsCache();
    return { ok: true };
  });

export const cancelListingPatch = createServerFn({ method: "POST" })
  .validator(readCancelListingPatch)
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    const token = (data.token || "").trim();
    if (!token) return { ok: false, error: "token" };
    const patches = await loadPatches();
    const patch = patches.find((p) => p.id === data.id);
    if (!patch) return { ok: true };
    if (patch.verified) return { ok: false, error: "live" };
    if (patch.token !== token) return { ok: false, error: "token" };
    await replacePatches(patches.filter((p) => p.id !== data.id && Date.now() - p.created < 40 * PATCH_TTL_MS));
    return { ok: true };
  });

const contactHits = new Map<string, number>();

export const sendContact = createServerFn({ method: "POST" })
  .validator(readSendContact)
  .handler(async ({ data }): Promise<{
    ok: boolean;
    error?: string;
    relay?: string;
    subject?: string;
    activate?: boolean;
    ticket?: string;
  }> => {
    if ((data.hp || "").trim()) return { ok: true };
    if (data.consent !== true || data.transfer !== true) return { ok: false, error: "consent" };
    if (!consumeCaptchaTicket(data.captchaId || "", data.captcha || "", data.hp || "", data.captchaNonce || "")) return { ok: false, error: "captcha" };
    const name = (data.name || "").trim().slice(0, 80);
    const email = (data.email || "").trim().toLowerCase().slice(0, 120);
    const message = (data.message || "").trim().slice(0, 2000);
    const topic = (data.topic || "general").slice(0, 24);
    const listingId = (data.listingId || "").trim().slice(0, 80);
    const ticket = makeContactTicket();
    if (name.length < 2 || message.length < 2 || !email) return { ok: false, error: "need" };
    if (!MAIL_RE.test(email)) return { ok: false, error: "email" };
    if (!(await mailboxDomainOk(email))) return { ok: false, error: "email" };
    const now = Date.now();
    const stamp = contactHits.get(email) || 0;
    if (now - stamp < 12_000) return { ok: false, error: "rate" };
    if (contactCapped(clientKey("contact"))) return { ok: false, error: "cap" };
    if (tooMany(clientKey(`mail:${email}`), 5, 60 * 60_000)) return { ok: false, error: "rate" };
    await persistContact({ name, email, message, topic, ticket, listingId });
    saveContactTicket({ id: ticket, topic, listingId, name, email, message, created: now });
    try {
      recordConsent(data.form || "", ticket, data.textVersion || "");
    } catch {
      /* el envío no depende del log */
    }
    contactHits.set(email, now);
    const payload = { name, email, message, topic, ticket, listingId };
    const wantAck = data.ack === true;
    const sent = await forwardFormSubmit(payload);
    const ack = wantAck ? await forwardAck(payload) : "skip";
    const relay = contactRelay();
    const activate = wantAck && (sent === "activate" || ack === "activate");
    if (sent === "ok" && ack === "ok") return { ok: true, subject: `${relay.subject} · ${topic} · ${ticket}`, activate, ticket };
    return {
      ok: true,
      relay: sent === "ok" ? undefined : relay.url,
      subject: `${relay.subject} · ${topic} · ${ticket}`,
      activate,
      ticket,
    };
  });
