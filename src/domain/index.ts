export type {
  Candle,
  ChartRange,
  ClarityPayload,
  DeskExtras,
  FearGreedPayload,
  HeatBucket,
  LiqCluster,
  LiqMagnet,
  LiqRange,
  LiquidityPayload,
  MaKey,
  MarketPayload,
  MarketTick,
  OnchainPayload,
  EtfFlowPayload,
  EtfFundFlow,
  PulsePayload,
  CommunityPost,
  CommunityFeed,
  NetworkEvent,
  EventKind,
  EventsPayload,
  NewsItem,
  TrendItem,
  SeriesPoint,
  GradeBand,
  MerchantPlace,
  ShopPin,
  MerchantVote,
  MerchantLocal,
  Community,
  CommunityLink,
} from "./entities";

export { eventIsLive, isGenericPlaceCategory, isShopCluster, pinAsPlace, placeAsPin, refineShopIcon } from "./entities";
export {
  EVENT_PAGE,
  EVENT_PAGE_MOBILE,
  eventPageSize,
  applyEventQuery,
  buildEventBoard,
  eventContinent,
  eventQueryFromSearch,
  pageEvents,
  sameCountry,
  sortEventsByDate,
} from "./event-board";
export type { EventBoardPage, EventBoardQuery, EventFacets } from "./event-board";
export type { ContinentId } from "./geo-regions";
export { continentOf, continentFromLabel, isoFromCountryName } from "./geo-regions";
export { pickBestFix, isPreciseFix, isUsefulFix, gpsFailOf, geoBannerKey, irFailKey, MIN_STREET_ACCURACY_M } from "./geo-fix";
export type { GpsFail, GpsSession, GeoCause } from "./geo-fix";
export type { CityFrame, GeoFix } from "./geo-frame";
export { boxAround, frameFromFix } from "./geo-frame";
export { slugifyName, localShopId, draftShop, draftCommunity, rateLocal, rateCommunity } from "./map-compose";
export { addressIssues } from "./street-addr";
export type { AddrIssue, StreetHit } from "./street-addr";
export {
  LANGUAGES,
  LEARN_HUB,
  LEGAL_NAV,
  MARKET_HUB,
  OLD_HASH_MAP,
  PRIMARY_NAV,
  ROOMS,
  UTILITY_NAV,
  hashLocation,
  sectorOf,
  spyOf,
} from "./nav";
export type { DeskSector, HashLocation, LangId, NavItem, Room, RoomId } from "./nav";
export { syntheticCandles, syntheticDailyHistory } from "./synthetic";

export {
  KIND_LABEL,
  MA_WINDOWS_MS,
  axisTicks,
  candleKind,
  extent,
  isDojiKind,
  lastDefined,
  niceLinearTicks,
  niceLogTicks,
  niceTimeTicks,
  resampleDaily,
  resampleWeekly,
  rollingTimeEma,
} from "./market-math";
export type { CandleKind } from "./market-math";

export { blendLiquidationMaps, buildLiquidationMap, liquidationEnvelope, summarizeLiquidations } from "./liquidation";
export type { HeatOpts } from "./liquidation";

export {
  averageStars,
  bandFromAvg,
  canRemove,
  gradeOf,
  GRADE_HEX,
  GRADE_LABEL,
  monthKey,
  votesInMonth,
} from "./merchant-grade";

export { liquidityScore, seriesDelta } from "./liquidity";
export { RANGE_SPEC, stitchCandles, hydrateCloses, applyTick } from "./series";
export { DAY_MS, TF_SPEC, homeLookback, resampleToTf, bucketStart } from "./ohlc";
export { SOCIAL_KEYS, SOCIALS, linksFromPicked, urlFor, keyFromUrl } from "./socials";
export { DAYS, EMPTY_HOURS, formatHours, isOpenNow, daySlots } from "./hours";
export { PAY_KEYS, PAYS } from "./pays";
export { communityTrust, listingTrust, hasScrapeLink, normalizeProofUrl, proofOnDeclaredMedium, shopIsPublic, communityIsPublic, overlayPending, cargaVerifyGate, withFoundingProfile } from "./verify";
export { feesFromMempool, feesFromEsplora, feesFromBitcoiner, mergeLiveFees, quoteReady } from "./fees";
export {
  addScore,
  dumpMapCsv,
  hydrateMapCsv,
  hoursFromCsv,
  hoursToCsv,
  mergeMapRows,
  parseMapCsv,
  logoUrl,
  imgSrc,
  eventFlyerSrc,
  rowToCommunity,
  rowToLocal,
} from "./map-csv";
