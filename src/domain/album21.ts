export const ALBUM_HASH_ALG = "SHA-256";
export const NICK_MAX_CHARS = 24;
export const NICK_MAX_WORDS = 3;
export const CANVAS_MAX_EDGE = 720;

export function padCard(nn: number): string {
  return String(nn).padStart(2, "0");
}

export function hash16Of(hex: string): string {
  return hex.slice(0, 16).toLowerCase();
}

export function albumFilename(nn: number, hash16: string, ext: "jpg" | "png"): string {
  return `bitacora21-${padCard(nn)}-${hash16Of(hash16)}.${ext}`;
}

export function bytesToHex(bytes: ArrayBuffer | Uint8Array): string {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  return [...view].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sha256Hex(data: BufferSource): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", data);
  return bytesToHex(digest);
}

export async function sha256Text(text: string): Promise<string> {
  return sha256Hex(new TextEncoder().encode(text));
}

export function randomNonce(): string {
  const buf = new Uint8Array(4);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

export function isoWithMsAndTz(now = new Date()): string {
  const pad = (n: number, w = 2) => String(n).padStart(w, "0");
  const off = -now.getTimezoneOffset();
  const sign = off >= 0 ? "+" : "-";
  const abs = Math.abs(off);
  const tz = `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}.${pad(now.getMilliseconds(), 3)}${tz}`;
}

export type NickIssue = "empty" | "long" | "words" | "phrase";

export function nicknameIssue(raw: string): NickIssue | null {
  const nick = raw.trim();
  if (!nick) return "empty";
  if (nick.length > NICK_MAX_CHARS) return "long";
  const words = nick.split(/\s+/).filter(Boolean);
  if (words.length > NICK_MAX_WORDS) return "words";
  if (words.length >= 8) return "phrase";
  return null;
}

export function nicknameOk(raw: string): boolean {
  return nicknameIssue(raw) === null;
}

/** Fit a source image into a canvas without allocating a full-resolution multi-image buffer. */
export function fitCanvasSize(srcW: number, srcH: number, maxEdge = CANVAS_MAX_EDGE): { w: number; h: number } {
  const edge = Math.max(srcW, srcH);
  if (edge <= maxEdge) return { w: srcW, h: srcH };
  const scale = maxEdge / edge;
  return { w: Math.max(1, Math.round(srcW * scale)), h: Math.max(1, Math.round(srcH * scale)) };
}

export function formatHashGroups(hex: string): string {
  return hex.replace(/(.{8})/g, "$1 ").trim();
}
