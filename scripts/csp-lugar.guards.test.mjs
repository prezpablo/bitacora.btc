import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { isGenericPlaceCategory, pinAsPlace, refineShopIcon } from "../src/domain/entities.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, acc);
    else if (
      /\.(ts|tsx|js|mjs)$/.test(name) &&
      !name.endsWith(".test.ts") &&
      !name.endsWith(".test.mjs")
    )
      acc.push(p);
  }
  return acc;
}

/**
 * Partes estáticas de los template strings (no el código dentro de ${}).
 * Un `onClick=` de JSX no entra: no está entre backticks.
 */
function templateStatics(src) {
  const parts = [];
  let buf = "";
  let quote = "";
  let escape = false;
  let line = false;
  let block = false;
  const stack = [];
  const flush = () => {
    if (buf) parts.push(buf);
    buf = "";
  };
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    const n = src[i + 1];
    if (line) {
      if (c === "\n") line = false;
      continue;
    }
    if (block) {
      if (c === "*" && n === "/") {
        block = false;
        i++;
      }
      continue;
    }
    if (quote) {
      if (escape) {
        escape = false;
        continue;
      }
      if (c === "\\") {
        escape = true;
        continue;
      }
      if (c === quote) quote = "";
      continue;
    }
    const top = stack[stack.length - 1];
    if (top && top.expr === 0) {
      if (c === "\\") {
        buf += c + (n || "");
        i++;
        continue;
      }
      if (c === "`") {
        flush();
        stack.pop();
        continue;
      }
      if (c === "$" && n === "{") {
        flush();
        top.expr = 1;
        i++;
        continue;
      }
      buf += c;
      continue;
    }
    if (top && top.expr > 0) {
      if (c === "'" || c === '"') {
        quote = c;
        continue;
      }
      if (c === "`") {
        stack.push({ expr: 0 });
        continue;
      }
      if (c === "{") {
        top.expr++;
        continue;
      }
      if (c === "}") {
        top.expr--;
        continue;
      }
      if (c === "/" && n === "/") {
        line = true;
        i++;
        continue;
      }
      if (c === "/" && n === "*") {
        block = true;
        i++;
        continue;
      }
      continue;
    }
    if (c === "/" && n === "/") {
      line = true;
      i++;
      continue;
    }
    if (c === "/" && n === "*") {
      block = true;
      i++;
      continue;
    }
    if (c === "'" || c === '"') {
      quote = c;
      continue;
    }
    if (c === "`") stack.push({ expr: 0 });
  }
  flush();
  return parts;
}

function rel(p) {
  return p.slice(root.length + 1);
}

// Allowlist exacta y vacía. Un on* nuevo en un template de src/ hace fallar el guard.
const CSP_ALLOW = [];

test("template strings under src have no new inline on* handlers", () => {
  const found = [];
  for (const file of walk(join(root, "src"))) {
    const statics = templateStatics(readFileSync(file, "utf8")).join("\n");
    for (const m of statics.matchAll(/\bon[A-Za-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/g)) {
      found.push({ file: rel(file), attr: m[0] });
    }
  }
  const key = (row) => `${row.file}\n${row.attr}`;
  assert.deepEqual(found.map(key).sort(), CSP_ALLOW.map(key).sort());
});

test("leaflet image fallbacks listen for errors instead of inline handlers", () => {
  const src = readFileSync(join(root, "src/components/map/spend-map.tsx"), "utf8");
  assert.match(src, /data-fallback="hide-next"/);
  assert.match(src, /data-fallback="remove"/);
  assert.match(src, /data-fallback="hide-next-flex"/);
  assert.match(src, /addEventListener\(\s*"error"/);
  assert.doesNotMatch(src, /\bonerror\s*=/);
});

// TODO(i18n): "lugar" es la categoría cruda (entities.ts ~229-258). Traducirla
// o ocultarla cambia lo que se ve (nombre de un pin sin nombre, pista del buscador).
// Cada literal actual está contado. Uno nuevo hace fallar el guard.
const LUGAR_LITERALS = {
  "src/components/map/spend-map.tsx": 1,
  "src/domain/entities.ts": 5,
  "src/infrastructure/btc-map.ts": 2,
  "src/infrastructure/catalog.ts": 4,
  "src/infrastructure/shop-cluster.ts": 4,
};

test("raw category lugar does not gain a new literal", () => {
  const counts = {};
  for (const file of walk(join(root, "src"))) {
    const n = [...readFileSync(file, "utf8").matchAll(/["']lugar["']/g)].length;
    if (n) counts[rel(file)] = n;
  }
  assert.deepEqual(counts, LUGAR_LITERALS);
});

test("lugar is not a new visible category sink", () => {
  const hints = [];
  const renders = [];
  for (const file of walk(join(root, "src/components"))) {
    if (!file.endsWith(".tsx")) continue;
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/hint:\s*[A-Za-z0-9_?.]*\.category/g)) {
      hints.push(`${rel(file)}:${m[0]}`);
    }
    for (const m of src.matchAll(/\{[^{}\n]*\.category[^{}\n]*\}/g)) {
      const at = m.index ?? 0;
      const before = src.slice(Math.max(0, at - 240), at);
      const guarded = /!==\s*["']lugar["']/.test(before) || /refineShopIcon\(/.test(before);
      if (!guarded) renders.push(`${rel(file)}:${m[0].trim()}`);
    }
  }
  // La pista guarda la categoría cruda. Al pintarla, la genérica sale en el idioma de la página.
  assert.deepEqual(hints, [
    "src/components/map/map-search.tsx:hint: p.category",
    "src/components/map/map-search.tsx:hint: p.category",
  ]);
  assert.deepEqual(renders, []);
  assert.match(readFileSync(join(root, "src/components/map/map-search.tsx"), "utf8"), /isGenericPlaceCategory\(hit\.hint\)/);
  assert.equal(isGenericPlaceCategory("lugar"), true);
  assert.equal(isGenericPlaceCategory("cafe"), false);
  assert.equal(isGenericPlaceCategory("shop"), false);
  assert.equal(refineShopIcon("lugar", ""), "");
  assert.equal(refineShopIcon("lugar", "Cafe Centro"), "cafe");
  assert.notEqual(refineShopIcon("", "sin nombre"), "lugar");
  // Pin sin nombre: el nombre visible sigue siendo la categoría cruda.
  const unnamed = pinAsPlace({ id: "x", lat: 0, lon: 0, icon: "lugar" });
  assert.equal(unnamed.category, "lugar");
  assert.equal(unnamed.name, "lugar");
  const named = pinAsPlace({ id: "y", lat: 0, lon: 0, icon: "lugar", name: "Kiosco" });
  assert.equal(named.name, "Kiosco");
  assert.notEqual(named.category, "lugar");
});
