#!/usr/bin/env node
/**
 * Browser check: Cuaderno, Lecturas and Laboratorio progress reach the hub
 * immediately and after reload.
 * Needs a running app: PROBE_ORIGIN=http://127.0.0.1:8080 node scripts/aprender-progress-browser.mjs
 */
import { chromium } from "playwright";

const origin = process.env.PROBE_ORIGIN || "http://127.0.0.1:8080";

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

async function hubCounts(page) {
  await page.waitForSelector("#aprender-hub-title", { timeout: 15000 });
  await page.waitForFunction(() => {
    const labels = [...document.querySelectorAll(".aprender-hub-card strong")].map((node) => node.textContent || "");
    return labels.length === 3 && labels.every((label) => label.length > 0);
  });
  return page.locator(".aprender-hub-card strong").allInnerTexts();
}

async function finishOnboarding(page) {
  const panel = page.locator("#antes-de-empezar");
  await panel.waitFor({ timeout: 15000 });
  for (let i = 0; i < 5; i++) {
    const start = panel.getByRole("button", { name: /Entendido, empezar|Got it, start|Entendi, começar/ });
    if (await start.count()) {
      await start.click();
      return;
    }
    await panel.getByRole("button", { name: /Siguiente|Next|Seguinte/ }).click();
  }
}

async function completeToyKey(page) {
  for (const label of ["Azar", "Clave privada", "Clave pública", "Dirección"]) {
    await page.locator("#parada-1").getByRole("button", { name: label, exact: true }).click();
  }
  await page.locator("#parada-1").getByRole("radio", { name: /Lo sé seguro|I know it|Sei com certeza/ }).click();
  await page.locator("#parada-1").getByRole("button", { name: "Verificar", exact: true }).click();
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await context.addInitScript(() => {
  localStorage.setItem("bitacora-storage", "min");
});
const page = await context.newPage();

try {
  await page.goto(`${origin}/?aprender=cuaderno&paso=antes`, { waitUntil: "networkidle" });
  await finishOnboarding(page);
  await page.goto(`${origin}/?aprender=cuaderno&paso=1`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => {
    const raw = localStorage.getItem("bitacora-aprender-v1");
    return Boolean(raw && JSON.parse(raw).onboarding?.hashSeen);
  });
  const skip = page.getByRole("button", { name: /Empezar de cero|Start from scratch|Começar do zero/ });
  await skip.waitFor();
  await page.waitForFunction(() => {
    const button = [...document.querySelectorAll("button")].find((node) => /Empezar de cero|Start from scratch|Começar do zero/.test(node.textContent || ""));
    return Boolean(button && button.getAttribute("aria-disabled") !== "true");
  });
  await skip.click();
  await page.waitForFunction(() => {
    const raw = localStorage.getItem("bitacora-aprender-v1");
    return Boolean(raw && JSON.parse(raw).u0?.done);
  });

  await page.goto(`${origin}/?aprender=lecturas&paso=1`, { waitUntil: "networkidle" });
  const mark = page.getByRole("button", { name: /Marcar como leída|Mark as read|Marcar como lida/ });
  await mark.waitFor();
  await page.waitForFunction(() => {
    const button = [...document.querySelectorAll("button")].find((node) => /Marcar como leída|Mark as read|Marcar como lida/.test(node.textContent || ""));
    return Boolean(button && !button.disabled);
  });
  await mark.click();
  await page.waitForFunction(() => {
    const raw = localStorage.getItem("bitacora-aprender-v1");
    const stored = raw ? JSON.parse(raw) : null;
    return Boolean(stored?.u0?.done && stored?.lecturas?.conciencia?.read);
  });

  await page.goto(`${origin}/?aprender=laboratorio&paso=1`, { waitUntil: "networkidle" });
  await page.waitForSelector("#parada-1-title", { timeout: 15000 });
  await completeToyKey(page);
  await page.waitForFunction(() => {
    const raw = localStorage.getItem("bitacora-aprender-v1");
    return Boolean(raw && JSON.parse(raw).lab?.stops?.["1"]?.done);
  });

  await page.goto(`${origin}/`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => {
    const labels = [...document.querySelectorAll(".aprender-hub-card strong")].map((node) => node.textContent || "");
    return labels[0] === "1 de 4" && labels[1] === "1 de 5" && labels[2] === "1 de 4";
  }, null, { timeout: 10000 });
  const after = await hubCounts(page);
  if (after[0] !== "1 de 4") fail(`Cuaderno hub count after actions: ${after[0]}`);
  if (after[1] !== "1 de 5") fail(`Lecturas hub count after actions: ${after[1]}`);
  if (after[2] !== "1 de 4") fail(`Laboratorio hub count after actions: ${after[2]}`);

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("bitacora-aprender-v1") || "null"));
  if (!stored?.u0?.done) fail("Cuaderno U0 was not written to bitacora-aprender-v1");
  if (!stored?.lecturas?.conciencia?.read) fail("Lectura read mark was not written");

  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(() => {
    const labels = [...document.querySelectorAll(".aprender-hub-card strong")].map((node) => node.textContent || "");
    return labels[0] === "1 de 4" && labels[1] === "1 de 5" && labels[2] === "1 de 4";
  }, null, { timeout: 10000 });
  const reloaded = await hubCounts(page);
  if (reloaded[0] !== "1 de 4") fail(`Cuaderno hub count after reload: ${reloaded[0]}`);
  if (reloaded[1] !== "1 de 5") fail(`Lecturas hub count after reload: ${reloaded[1]}`);
  if (reloaded[2] !== "1 de 4") fail(`Laboratorio hub count after reload: ${reloaded[2]}`);

  if (!process.exitCode) console.log(JSON.stringify({ ok: true, after, reloaded, labDone: Boolean(stored?.lab?.stops?.["1"]?.done) }, null, 2));
} finally {
  await browser.close();
}
