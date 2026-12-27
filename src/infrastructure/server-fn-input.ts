import { z } from "zod";

/** Misma expresión que `MAIL_RE` en contact-mail. El test las mantiene iguales. */
export const CONTACT_MAIL_RE =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

/** Error corto. Sin volcado de Zod ni stack: el marco no debe devolver un trazado al cliente. */
export class InputError extends Error {
  constructor() {
    super("invalid");
    this.name = "InputError";
    this.stack = undefined;
  }
}

export function parseInput<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) throw new InputError();
  return parsed.data;
}

function parseOptional<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
  return parseInput(schema, input ?? {});
}

/** `strip` descarta claves que el cliente no declaró. */
function fields<T extends z.ZodRawShape>(shape: T) {
  return z.object(shape).strip();
}

const lang = z.enum(["es", "en", "pt"]);
const lat = z.number().finite().gte(-90).lte(90);
const lon = z.number().finite().gte(-180).lte(180);
const zoom = z.number().finite().gte(0).lte(22);
/** Un post de Instagram, Facebook o X con query larga cabe. 2048 es el tope de un href. */
const URL_MAX = 2048;
/** Un nombre comercial largo entra. El handler sigue recortando al guardar. */
const NAME_MAX = 200;

const id = z.string().max(120);
const token = z.string().max(32);
const captchaId = z.string().max(64).optional();
const captcha = z.string().max(32).optional();
const captchaNonce = z.string().max(32).optional();
const hp = z.string().max(200).optional();
const consent = z.boolean().optional();
const textVersion = z.string().max(32).optional();
const form = z.enum(["shop", "community", "pin", "experience", "patch", "contact"]).optional();

const captchaFields = {
  captchaId,
  captcha,
  captchaNonce,
  hp,
  consent,
  textVersion,
  form,
};

function hasControl(raw: string) {
  for (let i = 0; i < raw.length; i++) {
    if (raw.charCodeAt(i) <= 31) return true;
  }
  return false;
}

function proofShapeOk(raw: string) {
  const t = raw.trim();
  if (!t) return true;
  if (hasControl(t)) return false;
  if (/^(javascript|data|file|blob|vbscript):/i.test(t)) return false;
  const url = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

const proof = z.string().max(URL_MAX).refine(proofShapeOk).optional();

function logoShapeOk(raw: string) {
  const t = raw.trim();
  if (!t) return true;
  if (/^(javascript|vbscript|file|blob):/i.test(t)) return false;
  if (/^data:/i.test(t)) return /^data:image\/(png|jpe?g|gif|webp|svg\+xml)/i.test(t);
  if (t.startsWith("/") && !t.startsWith("//")) return /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(t) && t.length <= 500;
  try {
    const href = t.startsWith("//") ? `https:${t}` : /^https?:\/\//i.test(t) ? t : `https://${t}`;
    const u = new URL(href);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

const logo = z.string().max(400_000).refine(logoShapeOk).optional();
const linkList = z.array(z.string().max(URL_MAX).refine(proofShapeOk)).max(24).optional();

export function contactEmailOk(raw: string) {
  const email = raw.trim().toLowerCase();
  return email.length > 0 && email.length <= 120 && CONTACT_MAIL_RE.test(email);
}

function emailField(raw: string) {
  const t = raw.trim();
  if (!t) return true;
  return t.length <= 120 && CONTACT_MAIL_RE.test(t);
}

const marketInput = fields({
  range: z.enum(["1d", "1w", "1m", "6m"]),
  liq: z.enum(["1d", "1w", "1m"]),
});

const deskInput = fields({ range: z.enum(["1d", "1w", "1m", "6m"]) });

const pulseInput = fields({ lang: lang.optional() });

const merchantsInput = fields({
  west: z.number().finite().gte(-360).lte(360),
  south: z.number().finite().gte(-120).lte(120),
  east: z.number().finite().gte(-360).lte(360),
  north: z.number().finite().gte(-120).lte(120),
  zoom: zoom.optional(),
});

const merchantInput = fields({ id: z.string().min(1).max(120) });
const searchInput = fields({ q: z.string().max(200) });
const vouchSearchInput = fields({ q: z.string().max(200).optional() });
const feedInput = fields({ lang: lang.optional() });

const eventInput = fields({
  page: z.number().int().gte(1).lte(500).optional(),
  size: z.number().int().gte(1).lte(24).optional(),
  dir: z.enum(["asc", "desc"]).optional(),
  continent: z.enum(["", "americas", "europe", "africa", "asia", "oceania", "online"]).optional(),
  country: z.string().max(8).optional(),
  countryName: z.string().max(80).optional(),
  platform: z.string().max(80).optional(),
  kind: z.enum(["", "meetup", "conference", "workshop", "hackathon", "online", "other"]).optional(),
});

const cityInput = fields({ lat, lon, zoom: zoom.optional() });
const addressQueryInput = fields({
  q: z.string().max(240),
  lang: lang.optional(),
  lat: lat.optional(),
  lon: lon.optional(),
});
const addressGeoInput = fields({ lat, lon, lang: lang.optional() });
const guideInput = fields({ fromLat: lat, fromLon: lon, toLat: lat, toLon: lon });

const saveMapCsvInput = fields({
  csv: z.string().max(350_000),
  captchaId,
  captcha,
  captchaNonce,
  hp,
});

const mapListingInput = fields({
  kind: z.enum(["shop", "community"]),
  name: z.string().max(NAME_MAX),
  slug: z.string().max(NAME_MAX).optional(),
  description: z.string().max(500).optional(),
  notes: z.string().max(280).optional(),
  address: z.string().max(800).optional(),
  logo,
  lat,
  lon,
  socials: z.string().max(4_000).optional(),
  hours: z.string().max(400).optional(),
  pays: z.string().max(80).optional(),
  ...captchaFields,
});

const idTokenInput = fields({ id, token });
const pinInput = fields({
  name: z.string().max(NAME_MAX),
  blurb: z.string().max(220),
  proof,
  links: linkList,
  ...captchaFields,
});
const verifyProofInput = fields({ id, proof });
const experienceInput = fields({
  activity: z.string().max(120),
  city: z.string().max(80),
  when: z.string().max(40).optional(),
  recurrent: z.boolean().optional(),
  price: z.string().max(16).optional(),
  deal: z.boolean().optional(),
  ...captchaFields,
});
const mapVerifyInput = fields({ id, token: token.optional(), proof });
const patchInput = fields({
  listingId: z.string().max(120),
  name: z.string().max(NAME_MAX).optional(),
  description: z.string().max(500).optional(),
  address: z.string().max(800).optional(),
  notes: z.string().max(280).optional(),
  logo,
  hours: z.string().max(400).optional(),
  pays: z.string().max(80).optional(),
  socials: z.string().max(4_000).optional(),
  proof,
  lat: lat.optional(),
  lon: lon.optional(),
  community: z.boolean().optional(),
  vouchCommunityId: z.string().max(120).optional(),
  ...captchaFields,
});
const contactInput = fields({
  name: z.string().max(80),
  email: z.string().max(120).refine(emailField),
  message: z.string().max(2_000),
  topic: z.enum(["general", "map", "dispute", "events", "collab", "rights"]).optional(),
  listingId: z.string().max(80).optional(),
  hp,
  captchaId,
  captcha,
  captchaNonce,
  consent,
  transfer: z.boolean().optional(),
  ack: z.boolean().optional(),
  textVersion,
  form,
});

export const readMarket = (input: z.input<typeof marketInput>) => parseInput(marketInput, input);
export const readDeskExtras = (input: z.input<typeof deskInput>) => parseInput(deskInput, input);
export const readPulse = (input: z.input<typeof pulseInput> | undefined) => parseOptional(pulseInput, input);
export const readMerchants = (input: z.input<typeof merchantsInput>) => parseInput(merchantsInput, input);
export const readMerchant = (input: z.input<typeof merchantInput>) => parseInput(merchantInput, input);
export const readSearchMap = (input: z.input<typeof searchInput>) => parseInput(searchInput, input);
export const readSearchVouchCommunities = (input: z.input<typeof vouchSearchInput> | undefined) => parseOptional(vouchSearchInput, input);
export const readCommunityFeed = (input: z.input<typeof feedInput> | undefined) => parseOptional(feedInput, input);
export const readNetworkEvents = (input: z.input<typeof eventInput> | undefined) => parseOptional(eventInput, input);
export const readCityFrame = (input: z.input<typeof cityInput>) => parseInput(cityInput, input);
export const readSearchAddress = (input: z.input<typeof addressQueryInput>) => parseInput(addressQueryInput, input);
export const readReverseAddress = (input: z.input<typeof addressGeoInput>) => parseInput(addressGeoInput, input);
export const readNearbyAddress = (input: z.input<typeof addressGeoInput>) => parseInput(addressGeoInput, input);
export const readGuidePath = (input: z.input<typeof guideInput>) => parseInput(guideInput, input);
export const readSaveMapCsv = (input: z.input<typeof saveMapCsvInput>) => parseInput(saveMapCsvInput, input);
export const readSubmitMapListing = (input: z.input<typeof mapListingInput>) => parseInput(mapListingInput, input);
export const readCancelMapListing = (input: z.input<typeof idTokenInput>) => parseInput(idTokenInput, input);
export const readSubmitCommunityPin = (input: z.input<typeof pinInput>) => parseInput(pinInput, input);
export const readVerifyCommunityPin = (input: z.input<typeof verifyProofInput>) => parseInput(verifyProofInput, input);
export const readCancelCommunityPin = (input: z.input<typeof idTokenInput>) => parseInput(idTokenInput, input);
export const readSubmitExperience = (input: z.input<typeof experienceInput>) => parseInput(experienceInput, input);
export const readVerifyExperience = (input: z.input<typeof verifyProofInput>) => parseInput(verifyProofInput, input);
export const readCancelExperience = (input: z.input<typeof idTokenInput>) => parseInput(idTokenInput, input);
export const readVerifyMapListing = (input: z.input<typeof mapVerifyInput>) => parseInput(mapVerifyInput, input);
export const readSubmitListingPatch = (input: z.input<typeof patchInput>) => parseInput(patchInput, input);
export const readVerifyListingPatch = (input: z.input<typeof mapVerifyInput>) => parseInput(mapVerifyInput, input);
export const readCancelListingPatch = (input: z.input<typeof idTokenInput>) => parseInput(idTokenInput, input);
export const readSendContact = (input: z.input<typeof contactInput>) => parseInput(contactInput, input);
