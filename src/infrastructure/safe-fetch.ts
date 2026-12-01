import https from "node:https";
import { Readable } from "node:stream";
import type { ClientRequest, IncomingMessage } from "node:http";
import { BlockList, isIP } from "node:net";
import { lookup } from "node:dns/promises";

const UA =
  "Mozilla/5.0 (compatible; bitacora.btc/1.0; +https://github.com/prezpablo/bitacora.btc) AppleWebKit/537.36";

const blocked = new BlockList();
// Lista aparte: si el /96 mapeado vive en `blocked`, Node trata toda IPv4 como mapeada y la rechaza.
const mapped = new BlockList();

function block4(address: string, prefix: number) {
  blocked.addSubnet(address, prefix, "ipv4");
}

function block6(address: string, prefix: number) {
  blocked.addSubnet(address, prefix, "ipv6");
}

block4("0.0.0.0", 8);
block4("10.0.0.0", 8);
block4("100.64.0.0", 10);
block4("127.0.0.0", 8);
block4("169.254.0.0", 16);
block4("172.16.0.0", 12);
block4("192.0.0.0", 24);
block4("192.0.2.0", 24);
block4("192.168.0.0", 16);
block4("198.18.0.0", 15);
block4("198.51.100.0", 24);
block4("203.0.113.0", 24);
block4("224.0.0.0", 4);
block4("240.0.0.0", 4);

blocked.addAddress("::", "ipv6");
blocked.addAddress("::1", "ipv6");
mapped.addSubnet("::ffff:0:0", 96, "ipv6");
mapped.addSubnet("::ffff:0:0:0", 96, "ipv6");
block6("64:ff9b::", 96);
block6("64:ff9b:1::", 48);
block6("100::", 64);
block6("2001:2::", 32);
block6("2001:db8::", 32);
block6("2002::", 16);
block6("fc00::", 7);
block6("fe80::", 10);
block6("fec0::", 10);
block6("ff00::", 8);

/** Direcciones que no son un destino público. Cubre el mapeo IPv4 que Node escribe como ::ffff:7f00:1. */
export function ipPublic(ip: string) {
  const v = isIP(ip);
  if (v === 4) return !blocked.check(ip, "ipv4");
  if (v === 6) return !mapped.check(ip, "ipv6") && !blocked.check(ip, "ipv6");
  return false;
}

const SELF_HOST =
  /(^|\.)nip\.io$|(^|\.)sslip\.io$|(^|\.)localhost$|metadata\.google\.internal$|^bitacora\.org$|^www\.bitacora\.org$|^bitacorabtc\.org$|^www\.bitacorabtc\.org$/i;
const SELF_IP = new Set(["45.158.116.49", "2a0a:3840:8078:116::2d9e:7431:1337"]);

export function isPublicHttp(raw: string) {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:") return false;
    if (u.username || u.password) return false;
    const host = u.hostname.replace(/^\[|\]$/g, "").toLowerCase();
    if (!host || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".localhost")) {
      return false;
    }
    if (host === "::1" || host.endsWith(".onion")) return false;
    if (SELF_HOST.test(host)) return false;
    if (SELF_IP.has(host)) return false;
    if (isIP(host) && !ipPublic(host)) return false;
    if (/^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(host)) return false;
    return true;
  } catch {
    return false;
  }
}

type Pin = { address: string; family: 4 | 6 };

export type HostLookup = (host: string) => Promise<readonly { address: string; family: number }[]>;

export type PinnedRequest = (
  options: https.RequestOptions,
  callback: (res: IncomingMessage) => void,
) => ClientRequest;

/** El socket usa esta IP. No vuelve a preguntar al DNS. */
export function pinnedLookup(address: string, family: 4 | 6) {
  return (
    _hostname: string,
    options: { all?: boolean },
    callback: (err: NodeJS.ErrnoException | null, address: string | { address: string; family: number }[], family?: number) => void,
  ) => {
    if (options?.all) callback(null, [{ address, family }]);
    else callback(null, address, family);
  };
}

async function systemLookup(host: string) {
  return lookup(host, { all: true, verbatim: true });
}

function pinFamily(address: string, family: number): 4 | 6 | 0 {
  if (family === 6 || isIP(address) === 6) return 6;
  if (family === 4 || isIP(address) === 4) return 4;
  return 0;
}

async function dnsPins(host: string, resolve: HostLookup = systemLookup): Promise<Pin[] | null> {
  const name = host.replace(/^\[|\]$/g, "").toLowerCase();
  if (!name) return null;
  if (isIP(name)) {
    if (!ipPublic(name) || SELF_IP.has(name)) return null;
    const family = pinFamily(name, isIP(name));
    return family === 0 ? null : [{ address: name, family }];
  }
  try {
    const rows = await resolve(name);
    if (!rows.length) return null;
    const pins: Pin[] = [];
    const seen = new Set<string>();
    for (const row of rows) {
      const address = row.address.toLowerCase();
      const family = pinFamily(address, row.family);
      if (!family || !ipPublic(address) || SELF_IP.has(address)) return null;
      if (seen.has(address)) continue;
      seen.add(address);
      pins.push({ address, family });
    }
    return pins.length ? pins : null;
  } catch {
    return null;
  }
}

async function dnsPin(host: string, resolve: HostLookup = systemLookup): Promise<Pin | null> {
  const pins = await dnsPins(host, resolve);
  return pins?.[0] ?? null;
}

export async function urlResolvesPublic(raw: string) {
  if (!isPublicHttp(raw)) return false;
  let host = "";
  try {
    host = new URL(raw).hostname;
  } catch {
    return false;
  }
  return (await dnsPin(host)) !== null;
}

function header(res: IncomingMessage, name: string) {
  const raw = res.headers[name];
  return (Array.isArray(raw) ? raw[0] : raw || "").trim();
}

function readCapped(res: IncomingMessage) {
  return new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    res.on("data", (chunk: Buffer) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    res.on("end", () => resolve(Buffer.concat(chunks).toString("utf8").slice(0, 200_000)));
    res.on("error", reject);
  });
}

function getPinned(url: string, pin: Pin) {
  const u = new URL(url);
  const host = u.hostname.replace(/^\[|\]$/g, "");
  const signal = AbortSignal.timeout(5000);
  return new Promise<{ status: number; location: string; type: string; body: string }>((resolve, reject) => {
    const req = https.request(
      {
        protocol: "https:",
        hostname: host,
        port: u.port || 443,
        path: `${u.pathname}${u.search}` || "/",
        method: "GET",
        servername: host,
        headers: {
          Accept: "text/html,application/json,text/plain,application/xml;q=0.9,*/*;q=0.8",
          "User-Agent": UA,
          "Accept-Language": "es,en;q=0.8",
        },
        lookup: pinnedLookup(pin.address, pin.family),
      },
      (res) => {
        const status = res.statusCode || 0;
        const location = header(res, "location");
        const type = header(res, "content-type").toLowerCase();
        if (status >= 300 && status < 400) {
          res.resume();
          resolve({ status, location, type, body: "" });
          return;
        }
        if (status < 200 || status >= 300) {
          res.resume();
          resolve({ status, location, type, body: "" });
          return;
        }
        readCapped(res).then(
          (body) => resolve({ status, location, type, body }),
          reject,
        );
      },
    );
    const stop = () => req.destroy();
    signal.addEventListener("abort", stop, { once: true });
    req.on("error", reject);
    req.on("close", () => signal.removeEventListener("abort", stop));
    req.end();
  });
}

export async function fetchPublic(url: string, hops = 0): Promise<string> {
  if (hops > 2 || !isPublicHttp(url)) return "";
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {
    return "";
  }
  const pin = await dnsPin(host);
  if (!pin) return "";
  try {
    const res = await getPinned(url, pin);
    if (res.status >= 300 && res.status < 400) {
      if (!res.location) return "";
      const next = new URL(res.location, url).toString();
      return fetchPublic(next, hops + 1);
    }
    if (res.status < 200 || res.status >= 300) return "";
    if (res.type && !/text|json|xml|html|markdown|javascript/i.test(res.type)) return "";
    return res.body.slice(0, 200_000);
  } catch {
    return "";
  }
}

function isHttps443(raw: string) {
  if (!isPublicHttp(raw)) return false;
  try {
    const port = new URL(raw).port;
    return port === "" || port === "443";
  } catch {
    return false;
  }
}

function nodeRequest(options: https.RequestOptions, callback: (res: IncomingMessage) => void) {
  return https.request(options, callback);
}

function hostHeader(host: string) {
  return host.includes(":") ? `[${host}]` : host;
}

function toResponse(res: IncomingMessage) {
  const headers = new Headers();
  for (const [key, value] of Object.entries(res.headers)) {
    if (typeof value === "string") headers.set(key, value);
    else if (Array.isArray(value)) for (const item of value) headers.append(key, item);
  }
  const status = res.statusCode || 0;
  return new Response(Readable.toWeb(res) as ReadableStream<Uint8Array>, { status, headers });
}

type HopResult = { kind: "redirect"; location: string } | { kind: "done"; response: Response };

function requestPinned(
  target: URL,
  pin: Pin,
  opts: { timeoutMs: number; headers?: Record<string, string>; request: PinnedRequest },
): Promise<HopResult> {
  const host = target.hostname.replace(/^\[|\]$/g, "");
  const signal = AbortSignal.timeout(opts.timeoutMs);
  const headers: Record<string, string> = {
    Accept: "image/*,*/*;q=0.8",
    "User-Agent": "Mozilla/5.0 Bitacora.btc",
  };
  for (const [key, value] of Object.entries(opts.headers || {})) {
    if (!/^host$/i.test(key)) headers[key] = value;
  }
  headers.Host = hostHeader(host);
  return new Promise((resolve, reject) => {
    let settled = false;
    const fail = (err: unknown) => {
      if (settled) return;
      settled = true;
      reject(err instanceof Error ? err : new Error(String(err)));
    };
    const finish = (result: HopResult) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };
    let incoming: IncomingMessage | null = null;
    let req: ClientRequest;
    try {
      req = opts.request(
        {
          protocol: "https:",
          hostname: host,
          port: 443,
          path: `${target.pathname}${target.search}` || "/",
          method: "GET",
          servername: isIP(host) ? undefined : host,
          headers,
          lookup: pinnedLookup(pin.address, pin.family),
          // Una sola IP. Si no, Node abre otra conexión y el error queda sin listener.
          autoSelectFamily: false,
        } as https.RequestOptions,
        (res) => {
          incoming = res;
          try {
            const status = res.statusCode || 0;
            if (status >= 300 && status < 400) {
              const location = header(res, "location");
              res.resume();
              finish({ kind: "redirect", location });
              return;
            }
            finish({ kind: "done", response: toResponse(res) });
          } catch (err) {
            res.resume();
            fail(err);
          }
        },
      );
    } catch (err) {
      fail(err);
      return;
    }
    const stop = () => {
      req.destroy();
      incoming?.destroy();
    };
    signal.addEventListener("abort", stop, { once: true });
    req.on("error", fail);
    req.on("socket", (sock) => sock.on("error", fail));
    req.end();
  });
}

export type FetchImageOptions = {
  timeoutMs?: number;
  headers?: Record<string, string>;
  /** Reescribe cada redirect (el unwrap de /logo). Cadena vacía rechaza el salto. */
  prepare?: (url: string) => string;
};

export type FetchImageDeps = {
  lookup?: HostLookup;
  request?: PinnedRequest;
};

/** IPv4 primero: si el AAAA no tiene ruta, el logo igual sale por la otra IP ya validada. */
function pinsToTry(pins: Pin[]) {
  return [...pins.filter((p) => p.family === 4), ...pins.filter((p) => p.family === 6)];
}

/**
 * GET de imagen en el puerto 443. Cada salto, redirects incluidos, se resuelve
 * otra vez. El socket solo usa IPs de esa respuesta. Máximo: la petición inicial y dos redirects.
 */
export async function fetchPublicImage(
  raw: string,
  options: FetchImageOptions = {},
  deps: FetchImageDeps = {},
): Promise<Response | null> {
  const resolve = deps.lookup ?? systemLookup;
  const request = deps.request ?? nodeRequest;
  const timeoutMs = options.timeoutMs ?? 10_000;
  let current = raw;
  for (let hops = 0; ; hops++) {
    if (hops > 2) return null;
    if (hops > 0 && options.prepare) {
      try {
        current = options.prepare(current) || "";
      } catch {
        return null;
      }
    }
    if (!current || !isHttps443(current)) return null;
    let target: URL;
    try {
      target = new URL(current);
    } catch {
      return null;
    }
    const pins = await dnsPins(target.hostname, resolve);
    if (!pins?.length) return null;
    let hop: HopResult | null = null;
    for (const pin of pinsToTry(pins)) {
      try {
        hop = await requestPinned(target, pin, { timeoutMs, headers: options.headers, request });
        break;
      } catch {
        hop = null;
      }
    }
    if (!hop) return null;
    if (hop.kind === "redirect") {
      if (!hop.location) return null;
      try {
        current = new URL(hop.location, current).toString();
      } catch {
        return null;
      }
      continue;
    }
    return hop.response;
  }
}
