import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("the weekly control point does not say the price sweeps shorts or longs", () => {
  const i18n = readFileSync(new URL("../lib/i18n.ts", import.meta.url), "utf8");
  const desk = [
    "../components/dashboard/desk-mercado.tsx",
    "../components/dashboard/market-widgets.tsx",
  ]
    .map((rel) => readFileSync(new URL(rel, import.meta.url), "utf8"))
    .join("\n");
  assert.doesNotMatch(i18n, /barre shorts|barre longs|sweeps shorts|sweeps longs|varre shorts|varre longs/);
  assert.doesNotMatch(desk, /pocUp|pocDown/);
  assert.match(desk, /pocBody/);
});

test("the CLARITY panel names a Polymarket-implied probability, not a house forecast", () => {
  const i18n = readFileSync(new URL("../lib/i18n.ts", import.meta.url), "utf8");
  const leads = [...i18n.matchAll(/clLead: "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(leads, [
    "Probabilidad implícita en Polymarket de que H.R.3633 se firme en 2026",
    "Polymarket-implied probability that H.R.3633 is signed in 2026",
    "Probabilidade implícita no Polymarket de que o H.R.3633 seja assinado em 2026",
  ]);
  for (const lead of leads) {
    assert.doesNotMatch(lead, /trad(e|ing)|apost|bet |comprar|vender/i);
  }
});
