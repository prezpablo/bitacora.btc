import { calendarDigestUrl, hostAllowed, OTS_CALENDAR_HOSTS } from "../domain/ots-calendars.ts";
import { hashIp, resolveIpPepper } from "./ip-pepper.ts";
import { peerFromHeaders, tooManyMemory } from "./rate-limit.ts";

export const OTS_DIGEST_BYTES = 32;
export const OTS_IP_MAX = 5;
export const OTS_GLOBAL_MAX = 40;
export const OTS_WINDOW_MS = 60 * 60_000;
export const OTS_TIMEOUT_MS = 8_000;
export const OTS_RESPONSE_CAP = 8 * 1024;
export const OTS_MIN_CALENDARS = 2;

export type OtsLang = "es" | "pt" | "en";

const RATE_MSG: Record<OtsLang, string> = {
  es: "Hay demasiados pedidos de sello desde esta conexión. Probá de nuevo más tarde.",
  pt: "Há pedidos demais de selo a partir desta conexão. Tente de novo mais tarde.",
  en: "There are too many timestamp requests from this connection. Try again later.",
};

const GENERIC_MSG: Record<OtsLang, string> = {
  es: "No se pudo completar el sello. Probá de nuevo más tarde.",
  pt: "Não foi possível concluir o selo. Tente de novo mais tarde.",
  en: "The timestamp could not be completed. Try again later.",
};

export type HeaderLike = { get(name: string): string | null };

export type OtsStampInput = {
  method: string;
  url: string;
  headers: HeaderLike;
  body: Uint8Array;
  fetchImpl?: typeof fetch;
};

export type OtsStampResult = {
  status: number;
  body: unknown;
  contentType: string;
};

function langOf(headers: HeaderLike): OtsLang {
  const raw = (headers.get("accept-language") || "").toLowerCase();
  if (raw.startsWith("pt") || raw.includes(",pt") || raw.includes("pt-")) return "pt";
  if (raw.startsWith("en") || raw.includes(",en") || raw.includes("en-")) return "en";
  return "es";
}

function json(status: number, body: unknown): OtsStampResult {
  return { status, body, contentType: "application/json; charset=utf-8" };
}

function requestHost(url: string, headers: HeaderLike): string {
  const host = headers.get("host")?.trim();
  if (host) return host.toLowerCase();
  try {
    return new URL(url).host.toLowerCase();
  } catch {
    return "";
  }
}

export function sameOriginOk(url: string, headers: HeaderLike): boolean {
  const origin = headers.get("origin");
  const site = (headers.get("sec-fetch-site") || "").toLowerCase();
  const host = requestHost(url, headers);
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }
  return site === "same-origin";
}

function contentTypeOk(headers: HeaderLike): boolean {
  const raw = (headers.get("content-type") || "").split(";")[0]?.trim().toLowerCase();
  return raw === "application/octet-stream";
}

async function readCapped(res: Response, cap: number): Promise<Uint8Array | null> {
  const buf = new Uint8Array(await res.arrayBuffer());
  if (buf.length === 0 || buf.length > cap) return null;
  return buf;
}

async function submitCalendar(
  host: string,
  digest: Uint8Array,
  fetchImpl: typeof fetch,
): Promise<{ host: string; stamp: string } | null> {
  if (!hostAllowed(host)) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), OTS_TIMEOUT_MS);
  try {
    const res = await fetchImpl(calendarDigestUrl(host), {
      method: "POST",
      headers: {
        Accept: "application/vnd.opentimestamps.v1",
      },
      body: Uint8Array.from(digest),
      redirect: "error",
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const bytes = await readCapped(res, OTS_RESPONSE_CAP);
    if (!bytes) return null;
    return { host, stamp: Buffer.from(bytes).toString("base64") };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Internal calendar submit used by /ots and by the album batch job. */
export async function submitOtsCommitment(
  digest: Uint8Array,
  fetchImpl: typeof fetch = fetch,
): Promise<{ host: string; stamp: string }[]> {
  if (digest.length !== OTS_DIGEST_BYTES) return [];
  const settled = await Promise.allSettled(
    OTS_CALENDAR_HOSTS.map((host) => submitCalendar(host, digest, fetchImpl)),
  );
  return settled
    .filter(
      (row): row is PromiseFulfilledResult<{ host: string; stamp: string } | null> =>
        row.status === "fulfilled",
    )
    .map((row) => row.value)
    .filter((row): row is { host: string; stamp: string } => Boolean(row));
}

export async function handleOtsStamp(input: OtsStampInput): Promise<OtsStampResult> {
  const lang = langOf(input.headers);
  if (input.method !== "POST") return json(405, { error: GENERIC_MSG[lang] });
  if (!sameOriginOk(input.url, input.headers)) return json(403, { error: GENERIC_MSG[lang] });
  if (!contentTypeOk(input.headers)) return json(400, { error: GENERIC_MSG[lang] });
  if (input.body.length !== OTS_DIGEST_BYTES) return json(400, { error: GENERIC_MSG[lang] });

  const ip = peerFromHeaders(input.headers);
  const ipKey = `ots|${hashIp(ip, resolveIpPepper())}`;
  if (
    tooManyMemory(ipKey, OTS_IP_MAX, OTS_WINDOW_MS) ||
    tooManyMemory("ots|global", OTS_GLOBAL_MAX, OTS_WINDOW_MS)
  ) {
    return json(429, { error: RATE_MSG[lang] });
  }

  const fetchImpl = input.fetchImpl ?? fetch;
  const calendars = await submitOtsCommitment(input.body, fetchImpl);

  if (calendars.length < OTS_MIN_CALENDARS) return json(502, { error: GENERIC_MSG[lang] });
  return json(200, { calendars });
}
