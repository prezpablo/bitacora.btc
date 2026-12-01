import { resolveMx } from "node:dns/promises";
import { appendFile, mkdir } from "node:fs/promises";
import { tooMany } from "./rate-limit.ts";

const INBOX = "data/contact-inbox.jsonl";
const SUBJECT = "Contacto Bitacora";
const DEST = "latamcriptomom@gmail.com";
const FROM_NAME = "Bitácora.btc";

export const MAIL_RE =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export async function mailboxDomainOk(email: string) {
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain) return false;
  try {
    const mx = await resolveMx(domain);
    return mx.some((r) => r.exchange);
  } catch {
    return false;
  }
}

export type ContactPayload = {
  name: string;
  email: string;
  message: string;
  topic?: string;
  /** Ignorado: el acuse no acepta texto elegido por el cliente. */
  auto?: string;
  ticket?: string;
  listingId?: string;
};

const HOUR = 60 * 60_000;
const ACK_NAME_MAX = 80;

/** Envíos de contacto por IP en una hora. */
export const CONTACT_IP_MAX = 5;
/** Envíos de contacto de todo el sitio en una hora. */
export const CONTACT_GLOBAL_MAX = 40;

/** true si este envío (y su acuse) supera el tope por IP o el global. */
export function contactCapped(ipKey: string) {
  if (tooMany(ipKey, CONTACT_IP_MAX, HOUR)) return true;
  if (tooMany("contact:global", CONTACT_GLOBAL_MAX, HOUR)) return true;
  return false;
}

function isAckBreak(code: number) {
  return code <= 0x1f || code === 0x7f || code === 0x2028 || code === 0x2029;
}

/** Nombre del emisor para el acuse: largo acotado, sin saltos ni HTML. */
export function ackName(raw: string) {
  let flat = "";
  for (const ch of raw || "") {
    const code = ch.codePointAt(0) ?? 0;
    flat += isAckBreak(code) ? " " : ch;
  }
  flat = flat.replace(/\s+/g, " ").trim().slice(0, ACK_NAME_MAX);
  return flat
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Plantilla fija. Lo único que varía es el nombre, ya escapado. */
export function ackMessage(name: string) {
  const who = ackName(name) || "—";
  return `Hola ${who}:\n\nRecibimos tu mensaje en Bitácora.btc.\n\nIniciativa Bitácora.btc\nConsciencia Bitcoin by LATAM Cripto Mom`;
}

export async function persistContact(p: ContactPayload) {
  try {
    await mkdir("data", { recursive: true });
    const { auto: _a, ...rest } = p;
    await appendFile(INBOX, JSON.stringify({ at: new Date().toISOString(), ...rest, subject: SUBJECT }) + "\n", "utf8");
  } catch {
    /* disk optional */
  }
}

export function contactRelay(): { url: string; subject: string } {
  return { url: `https://formsubmit.co/${DEST}`, subject: SUBJECT };
}

async function postSubmit(dest: string, fields: Record<string, string>): Promise<"ok" | "activate" | "fail"> {
  if (!MAIL_RE.test(dest)) return "fail";
  const body = new URLSearchParams({ ...fields, _captcha: "false", _template: fields._template || "table" });
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${dest}`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
      signal: AbortSignal.timeout(12_000),
    });
    const raw = await res.text();
    let json: { success?: string | boolean; message?: string } = {};
    try {
      json = JSON.parse(raw) as typeof json;
    } catch {
      json = { message: raw };
    }
    const msg = String(json.message || raw || "");
    if (/activ|confirm/i.test(msg)) return "activate";
    if (res.ok && (json.success === true || json.success === "true")) return "ok";
    return "fail";
  } catch {
    return "fail";
  }
}

export function forwardFormSubmit(p: ContactPayload) {
  return postSubmit(DEST, {
    name: p.name,
    email: p.email,
    message: p.message,
    topic: p.topic || "general",
    ticket: p.ticket || "",
    listing: p.listingId || "",
    _subject: `${SUBJECT}${p.topic ? ` · ${p.topic}` : ""}${p.ticket ? ` · ${p.ticket}` : ""}`,
    _replyto: p.email,
  });
}

/** Acuse al emisor con la plantilla fija. El campo `auto` del cliente no entra en el correo. */
export function forwardAck(p: ContactPayload) {
  return postSubmit(p.email, {
    name: FROM_NAME,
    email: p.email,
    message: ackMessage(p.name),
    _subject: `${FROM_NAME} · recibimos tu mensaje`,
    _replyto: p.email,
    _template: "box",
  });
}
