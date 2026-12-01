import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

process.env.BITACORA_SQLITE = join(mkdtempSync(join(tmpdir(), "contact-ack-")), "t.sqlite");

const {
  ackMessage,
  contactCapped,
  CONTACT_GLOBAL_MAX,
  CONTACT_IP_MAX,
  forwardAck,
  forwardFormSubmit,
} = await import("./contact-mail.ts");

const PHISH = "PHISH-TOKEN visit http://evil.example/wallet and send the seed";
const VISITOR = "visitor@example.com";
const OWNER = "latamcriptomom@gmail.com";

function nextMs() {
  const start = Date.now();
  const deadline = start + 50;
  while (Date.now() === start && Date.now() < deadline) {
    /* el tope cuenta marcas distintas; un mismo milisegundo se deduplica */
  }
}

type Hit = { url: string; body: string };

async function posted(run: () => Promise<unknown>) {
  const hits: Hit[] = [];
  const prev = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    hits.push({ url: String(input), body: String(init?.body ?? "") });
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  }) as typeof fetch;
  try {
    const result = await run();
    return { hits, result };
  } finally {
    globalThis.fetch = prev;
  }
}

test("el acuse ignora el texto auto del cliente y solo inserta el nombre escapado", async () => {
  const name = 'Ana <b onclick="x"> & "cita"';
  const { hits, result } = await posted(() =>
    forwardAck({
      name,
      email: VISITOR,
      message: "texto del visitante que no va en el acuse",
      topic: "rights",
      auto: PHISH,
      ticket: "TKT-9SECRET",
      listingId: "local:secret",
    }),
  );
  assert.equal(result, "ok");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].url, `https://formsubmit.co/ajax/${VISITOR}`);
  const params = new URLSearchParams(hits[0].body);
  const message = params.get("message") || "";
  assert.equal(message, ackMessage(name));
  assert.equal(
    message.split("\n")[0],
    "Hola Ana &lt;b onclick=&quot;x&quot;&gt; &amp; &quot;cita&quot;:",
  );
  assert.equal(params.get("name"), "Bitácora.btc");
  assert.equal(params.get("_subject"), "Bitácora.btc · recibimos tu mensaje");
  assert.equal(hits[0].body.includes(PHISH), false);
  assert.equal(message.includes("TKT-9SECRET"), false);
  assert.equal(message.includes("local:secret"), false);
  assert.equal(message.includes("texto del visitante"), false);
  assert.equal(message.includes("<b"), false);

  const broken = ackMessage(`Ana\u2028<script>\n${PHISH}`);
  assert.equal(broken.split("\n")[0], `Hola Ana &lt;script&gt; ${PHISH}:`);
  assert.equal(broken.split("\n").filter((line) => line.includes(PHISH)).length, 1);

  const capped = ackMessage(`${"A".repeat(90)}<script>${PHISH}`);
  assert.equal(capped.split("\n")[0], `Hola ${"A".repeat(80)}:`);
  assert.equal(capped.includes("script"), false);
  assert.equal(capped.includes(PHISH), false);
  assert.equal(
    ackMessage(" \n\t "),
    "Hola —:\n\nRecibimos tu mensaje en Bitácora.btc.\n\nIniciativa Bitácora.btc\nConsciencia Bitcoin by LATAM Cripto Mom",
  );
});

test("el aviso al dueño sigue llevando el mensaje y no el texto auto", async () => {
  const { hits, result } = await posted(() =>
    forwardFormSubmit({
      name: "Ana",
      email: VISITOR,
      message: "Quiero sumar un nodo",
      topic: "general",
      auto: PHISH,
      ticket: "TKT-ABC123",
      listingId: "local:1",
    }),
  );
  assert.equal(result, "ok");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].url, `https://formsubmit.co/ajax/${OWNER}`);
  const params = new URLSearchParams(hits[0].body);
  assert.equal(params.get("message"), "Quiero sumar un nodo");
  assert.equal(params.get("email"), VISITOR);
  assert.equal(params.get("name"), "Ana");
  assert.equal(params.get("ticket"), "TKT-ABC123");
  assert.equal(params.get("_replyto"), VISITOR);
  assert.equal(hits[0].body.includes(PHISH), false);
});

test("el tope por IP y el global cortan el envío", () => {
  const sameIp: boolean[] = [];
  for (let i = 0; i < CONTACT_IP_MAX + 1; i++) {
    nextMs();
    sameIp.push(contactCapped("contact-ip-a"));
  }
  assert.deepEqual(sameIp, [...Array(CONTACT_IP_MAX).fill(false), true]);

  nextMs();
  assert.equal(contactCapped("contact-ip-b"), false);

  let allowed = CONTACT_IP_MAX + 1;
  while (allowed < CONTACT_GLOBAL_MAX) {
    nextMs();
    assert.equal(contactCapped(`contact-ip-g-${allowed}`), false);
    allowed += 1;
  }
  nextMs();
  assert.equal(contactCapped("contact-ip-fresh"), true);
  nextMs();
  assert.equal(contactCapped("contact-ip-fresh-2"), true);
});

test("el formulario y sendContact no reenvían un acuse escrito por el cliente", () => {
  const mail = readFileSync(new URL("./contact-mail.ts", import.meta.url), "utf8");
  const server = readFileSync(new URL("./server-fns.ts", import.meta.url), "utf8");
  const form = readFileSync(
    new URL("../components/dashboard/contact.tsx", import.meta.url),
    "utf8",
  );
  const fn = server.slice(server.indexOf("export const sendContact"));
  assert.doesNotMatch(mail, /p\.auto/);
  assert.match(mail, /message: ackMessage\(p\.name\)/);
  assert.match(mail, /tooMany\(ipKey, CONTACT_IP_MAX/);
  assert.match(mail, /tooMany\("contact:global", CONTACT_GLOBAL_MAX/);
  assert.doesNotMatch(fn, /data\.auto/);
  assert.doesNotMatch(fn, /ackUrl/);
  assert.doesNotMatch(fn, /topic, auto/);
  const cap = fn.indexOf('contactCapped(clientKey("contact"))');
  const owner = fn.indexOf("forwardFormSubmit(payload)");
  const ack = fn.indexOf("forwardAck(payload)");
  assert.ok(cap > 0 && owner > cap && ack > owner);
  assert.match(fn, /tooMany\(clientKey\(`mail:\$\{email\}`\), 5, 60 \* 60_000\)/);
  assert.match(fn, /contactCapped\(clientKey\("contact"\)\)\) return \{ ok: false, error: "cap" \}/);
  assert.match(form, /postHiddenForm\(res\.relay/);
  assert.match(form, /res\.error === "cap"\) setErr\(t\("contactCap"\)\)/);
  assert.doesNotMatch(form, /setErr\(res\.error\)|setErr\("cap"\)|setErr\("rate"\)/);
  assert.doesNotMatch(form, /contactAuto|message: auto|res\.ack/);
  assert.equal(form.includes("\n          auto,"), false);
  const i18n = readFileSync(new URL("../lib/i18n.ts", import.meta.url), "utf8");
  const caps = [...i18n.matchAll(/contactCap: "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(caps, [
    "Ya recibimos muchos mensajes en esta hora. Esperá y volvé a escribirnos más tarde.",
    "We already received many messages this hour. Wait and write to us again later.",
    "Já recebemos muitas mensagens nesta hora. Espere e escreva para nós de novo mais tarde.",
  ]);
});
