import { chromium } from "playwright";

const origin = process.env.APRENDER_ORIGIN || "http://127.0.0.1:8080";
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 360, height: 800 } });
await context.addInitScript(() => {
  localStorage.setItem("bitacora-storage", "min");
  localStorage.setItem(
    "bitacora-aprender-v1",
    JSON.stringify({
      version: 1,
      onboarding: { hashSeen: true, hashSeenAt: "2026-12-30T12:00:00.000Z" },
      mode: "step",
      preferredDoor: null,
      u0: { done: true, skipped: true, score: null },
      findings: [],
      constancyDays: ["2026-12-30"],
      album21: { reached: ["c01"], sealed: [], downloads: [], finale: { nick: "" }, otsRequested: false },
      reviewsDone: 0,
      u1Check: null,
      myths: {},
    }),
  );
});
const page = await context.newPage();
await page.goto(`${origin}/?aprender=cuaderno&escena=u1-s1-entre-personas`, { waitUntil: "domcontentloaded" });
await page.locator("#escena-u1-s1-entre-personas").waitFor({ timeout: 20000 });
const chrome = await page.evaluate(() => ({
  view: document.getElementById("aprender")?.getAttribute("data-view"),
  head: getComputedStyle(document.querySelector(".site-head")).display,
}));
if (chrome.view !== "step" || chrome.head !== "none") {
  throw new Error(`scene chrome ${JSON.stringify(chrome)}`);
}
const label = page
  .locator("#escena-u1-s1-entre-personas label")
  .filter({ hasText: "Un banco tiene que aprobar cada envío antes de que salga." });
await label.evaluate((node) => node.scrollIntoView({ block: "start" }));
const box = await label.boundingBox();
if (!box) throw new Error("scene option missing");
const hit = await page.evaluate(
  ({ x, y }) => Boolean(document.elementFromPoint(x, y)?.closest("label")),
  { x: box.x + box.width / 2, y: box.y + Math.min(18, box.height / 2) },
);
if (!hit) throw new Error("scrolled scene option is covered");
await page.mouse.click(box.x + box.width / 2, box.y + Math.min(18, box.height / 2));
if (!(await label.locator("input").isChecked())) throw new Error("scene option did not select");

await page.goto(`${origin}/?aprender=cuaderno&mitos=1`, { waitUntil: "domcontentloaded" });
await page.locator("#mitos").waitFor({ timeout: 20000 });
const verify = page.locator("#mitos").getByRole("button", { name: "Verificar", exact: true });
await verify.evaluate((node) => node.scrollIntoView({ block: "center" }));
const before = await page.evaluate(() => Math.round(window.scrollY));
await page.waitForTimeout(2200);
const after = await page.evaluate(() => Math.round(window.scrollY));
if (before < 200 || after < 200) {
  throw new Error(`aprender scroll jumped ${before} -> ${after}`);
}
await browser.close();
console.log("scene mobile click ok");
