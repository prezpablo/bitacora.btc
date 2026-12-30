import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { emptyProgress, markLecturaRead, parseProgress } from "./aprender-progress.ts";
import { neighborPlaces } from "./aprender-nav.ts";

test("old progress without lecturas still parses", () => {
  const parsed = parseProgress(emptyProgress());
  assert.ok(parsed);
  assert.equal(parsed?.lecturas, undefined);
});

test("marcar como leída stays on the progress object", () => {
  const next = markLecturaRead(emptyProgress(), "historia", "2026-12-30T12:00:00.000Z");
  assert.equal(next.lecturas?.historia?.read, true);
  assert.equal(next.lecturas?.historia?.readAt, "2026-12-30T12:00:00.000Z");
});

test("laboratorio hub titles come from the stop pages", () => {
  const pack = JSON.parse(readFileSync(new URL("../content/aprender/laboratorio.es.json", import.meta.url), "utf8"));
  assert.equal(pack.stop2.title, "Guardar y respaldar la clave");
  assert.equal(pack.stop1.title, "Crear una clave de juguete");
  const hub = readFileSync(new URL("./aprender-hub.ts", import.meta.url), "utf8");
  assert.match(hub, /labStopTitle/);
  assert.match(hub, /pack\.warmup\.title/);
});

test("Aprender hub title and lead stay in es, pt and en", () => {
  const hub = readFileSync(new URL("../components/aprender/aprender-hub.tsx", import.meta.url), "utf8");
  const app = readFileSync(new URL("../components/aprender/aprender-app.tsx", import.meta.url), "utf8");
  const bar = readFileSync(new URL("../components/aprender/aprender-bar.tsx", import.meta.url), "utf8");
  const i18n = readFileSync(new URL("../lib/i18n.ts", import.meta.url), "utf8");
  assert.match(hub, /id="aprender-hub-title"/);
  assert.match(hub, /t\("navAprender"\)/);
  assert.match(hub, /t\("aprenderHubLead"\)/);
  assert.match(hub, /ap-measure/);
  assert.doesNotMatch(hub, /learnNotebook/);
  assert.doesNotMatch(hub, /tracking-wide text-primary uppercase/);
  assert.match(app, /place\.kind === "hub"\) return COPY\[lang\]\.navAprender/);
  assert.match(bar, /place\.kind !== "area"\) return COPY\[lang\]\.navAprender/);
  assert.match(
    i18n,
    /Aprendé Bitcoin a tu ritmo, sin crear cuentas y sin usar dinero real\. Elegí por dónde empezar: el Cuaderno para practicar cómo verificar por tu cuenta, las Lecturas para entender de dónde viene y cómo funciona, o el Laboratorio para probar una billetera de juguete\. Tu avance queda guardado solo en este navegador\./,
  );
  assert.match(
    i18n,
    /Aprenda Bitcoin no seu ritmo, sem criar contas e sem usar dinheiro real\. Escolha por onde começar: o Caderno para praticar como verificar por conta própria, as Leituras para entender de onde ele vem e como funciona, ou o Laboratório para experimentar uma carteira de brinquedo\. O seu progresso fica salvo só neste navegador\./,
  );
  assert.match(
    i18n,
    /Learn Bitcoin at your own pace, without creating accounts and without using real money\. Choose where to start: the Notebook to practice checking for yourself, the Readings to understand where it comes from and how it works, or the Lab to try a toy wallet\. Your progress stays saved only in this browser\./,
  );
  assert.match(i18n, /aprenderCuaderno: "Cuaderno"/);
  assert.match(i18n, /aprenderLecturas: "Lecturas"/);
  assert.match(i18n, /aprenderLaboratorio: "Laboratorio"/);
});

test("lab stop 2 neighbors are stop 1 and stop 3", () => {
  const near = neighborPlaces({ kind: "area", area: "laboratorio", paso: 2 });
  assert.deepEqual(near.prev, { kind: "area", area: "laboratorio", paso: 1 });
  assert.deepEqual(near.next, { kind: "area", area: "laboratorio", paso: 3 });
});
