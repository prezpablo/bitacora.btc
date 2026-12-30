#!/usr/bin/env node
/**
 * Browser check for Aprender URL navigation.
 * Needs a running app: PROBE_ORIGIN=http://127.0.0.1:8080 node scripts/aprender-url-browser.mjs
 */
import { chromium } from "playwright";

const origin = process.env.PROBE_ORIGIN || "http://127.0.0.1:8080";

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const hydration = [];
page.on("pageerror", (err) => {
  if (String(err).includes("418") || String(err).includes("Hydration")) hydration.push(String(err));
});
page.on("console", (msg) => {
  const text = msg.text();
  if (text.includes("418") || /hydrat/i.test(text)) hydration.push(text);
});

async function open(path) {
  hydration.length = 0;
  const res = await page.goto(`${origin}${path}`, { waitUntil: "networkidle" });
  if (!res || !res.ok()) fail(`load failed ${path}: ${res?.status()}`);
  await page.waitForSelector("#aprender-hub-title, #cuaderno-title, #laboratorio-title, #parada-2-title, #conciencia-title", {
    timeout: 15000,
  });
  await page.waitForSelector("#antes-de-empezar, #cuaderno-estado, #laboratorio-title, #parada-2-title, #aprender-hub-title, #conciencia-title", {
    timeout: 15000,
  });
  if (hydration.length) fail(`hydration/console errors on ${path}:\n${hydration.join("\n")}`);
}

try {
  await open("/");
  const homeTitle = await page.locator("#aprender-hub-title").innerText();
  if (!/^(Aprender|Learn)$/.test(homeTitle.trim())) fail(`hub title missing: ${homeTitle}`);

  await open("/?aprender=laboratorio&paso=2");
  await page.waitForSelector("#parada-2-title", { timeout: 15000 });
  const stopTitle = await page.locator("#parada-2-title").innerText();
  if (!/Guardar|respald/i.test(stopTitle)) fail(`stop 2 title unexpected: ${stopTitle}`);
  if (!page.url().includes("aprender=laboratorio") || !page.url().includes("paso=2")) {
    fail(`deep link URL lost: ${page.url()}`);
  }

  await open("/#historia");
  await page.waitForSelector("#historia", { timeout: 15000 });
  await page.waitForFunction(
    () => location.search.includes("aprender=lecturas") && location.search.includes("paso=2"),
    null,
    { timeout: 15000 },
  );
  const historiaUrl = page.url();
  if (!historiaUrl.includes("#historia")) fail(`legacy hash dropped: ${historiaUrl}`);
  if (!historiaUrl.includes("aprender=lecturas") || !historiaUrl.includes("paso=2")) {
    fail(`legacy #historia did not map to lecturas paso 2: ${historiaUrl}`);
  }

  await open("/");
  await page.locator('a[href="#historia"]').first().click();
  await page.waitForTimeout(300);
  const afterChip = page.url();
  if (!afterChip.includes("aprender=lecturas") || !afterChip.includes("paso=2")) {
    fail(`historia chip did not push lecturas paso 2: ${afterChip}`);
  }
  await page.goBack();
  await page.waitForTimeout(300);
  const backUrl = page.url();
  if (backUrl.includes("aprender=lecturas") && backUrl.includes("paso=2")) {
    fail(`Back did not leave the lectura step: ${backUrl}`);
  }

  await open("/?aprender=laboratorio&paso=2");
  await page.waitForSelector("#parada-2-title", { timeout: 15000 });
  await page.getByRole("button", { name: /Volver al mapa|Back to|Voltar/i }).first().click();
  await page.waitForTimeout(300);
  if (!page.url().includes("aprender=laboratorio") || page.url().includes("paso=2")) {
    fail(`lab map URL unexpected: ${page.url()}`);
  }
  await page.goBack();
  await page.waitForSelector("#parada-2-title", { timeout: 15000 });

  await open("/?aprender=nope&paso=2");
  await page.waitForTimeout(300);
  if (await page.locator("#parada-2-title").count()) fail("invalid area opened a lab stop");

  if (!process.exitCode) console.log(JSON.stringify({ ok: true, origin }, null, 2));
} finally {
  await browser.close();
}
