import {
  CERT_JSON_NAME,
  CERT_OTS_NAME,
  canonicalCertificateBytes,
  certDate,
  commitmentFromCertificate,
  ensureCertSalt,
  randomOtsNonce,
} from "./aprender-certificate.ts";
import type { AprenderProgress } from "./aprender-progress.ts";
import { serializeDetachedOts } from "./ots-file.ts";

export const OTS_POST_PATH = "/ots";

export type StampOk = {
  ok: true;
  progress: AprenderProgress;
  certBytes: Uint8Array;
  otsBytes: Uint8Array;
  jsonName: typeof CERT_JSON_NAME;
  otsName: typeof CERT_OTS_NAME;
};

export type StampFail = { ok: false; code: "rate" | "down" | "network" };

function b64ToBytes(raw: string): Uint8Array {
  const bin = atob(raw);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function confirmCertificateStamp(input: {
  progress: AprenderProgress;
  fetchImpl?: typeof fetch;
  now?: Date;
  nonce?: Uint8Array;
  lang?: string;
}): Promise<StampOk | StampFail> {
  const withSalt = ensureCertSalt(input.progress);
  const salt = withSalt.certSalt;
  if (!salt) return { ok: false, code: "network" };
  const date = certDate(input.now);
  const certBytes = canonicalCertificateBytes({ date, salt });
  const nonce = input.nonce ?? randomOtsNonce();
  const { fileHash, commitment } = await commitmentFromCertificate(certBytes, nonce);
  const fetchImpl = input.fetchImpl ?? fetch;
  let res: Response;
  try {
    res = await fetchImpl(OTS_POST_PATH, {
      method: "POST",
      headers: {
        "Content-Type": "application/octet-stream",
        "Accept-Language": input.lang || "es",
      },
      body: Uint8Array.from(commitment),
    });
  } catch {
    return { ok: false, code: "network" };
  }
  if (res.status === 429) return { ok: false, code: "rate" };
  if (res.status === 502) return { ok: false, code: "down" };
  if (!res.ok) return { ok: false, code: "network" };
  let payload: { calendars?: { stamp?: string }[] };
  try {
    payload = (await res.json()) as { calendars?: { stamp?: string }[] };
  } catch {
    return { ok: false, code: "down" };
  }
  const calendars = (payload.calendars ?? [])
    .map((row) => (row.stamp ? b64ToBytes(row.stamp) : null))
    .filter((row): row is Uint8Array => Boolean(row));
  if (calendars.length < 2) return { ok: false, code: "down" };
  const otsBytes = serializeDetachedOts({ fileHash, nonce, calendars });
  return {
    ok: true,
    progress: { ...withSalt, stampedAt: date, album21: { ...withSalt.album21, otsRequested: true } },
    certBytes,
    otsBytes,
    jsonName: CERT_JSON_NAME,
    otsName: CERT_OTS_NAME,
  };
}

export function digestHex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
