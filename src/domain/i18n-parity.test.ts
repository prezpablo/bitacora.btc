import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import ts from "typescript";
import { LANGUAGES } from "./nav.ts";

const LANGS = LANGUAGES.map((lang) => lang.id);

/**
 * Vacío a propósito: el país de Njalla no vive en la ficha.
 * Si el VPS tiene país, la página usa VPS_COUNTRY. No inventar una traducción.
 */
const KNOWN_I18N_GAPS = [
  "src/domain/third-parties.ts#THIRD_PARTIES[Njalla].country EMPTY es",
  "src/domain/third-parties.ts#THIRD_PARTIES[Njalla].country EMPTY en",
  "src/domain/third-parties.ts#THIRD_PARTIES[Njalla].country EMPTY pt",
  "src/domain/third-parties.ts#THIRD_PARTIES[Sello de tiempo].country EMPTY es",
  "src/domain/third-parties.ts#THIRD_PARTIES[Sello de tiempo].country EMPTY en",
  "src/domain/third-parties.ts#THIRD_PARTIES[Sello de tiempo].country EMPTY pt",
];

const EXTRA = new Set([
  "src/content/featured-events.ts",
  "src/domain/circular-copy.ts",
  "src/domain/legal-config.ts",
]);

function walk(dir: string, acc: string[] = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, acc);
    else if (/\.(ts|tsx)$/.test(name) && !name.endsWith(".test.ts")) acc.push(p);
  }
  return acc;
}

function litText(sf: ts.SourceFile, node: ts.Expression): string | null {
  let n: ts.Expression = node;
  while (ts.isAsExpression(n) || ts.isSatisfiesExpression(n) || ts.isParenthesizedExpression(n))
    n = n.expression;
  if (
    ts.isObjectLiteralExpression(n) ||
    ts.isArrayLiteralExpression(n) ||
    ts.isStringLiteral(n) ||
    ts.isNoSubstitutionTemplateLiteral(n) ||
    ts.isNumericLiteral(n) ||
    n.kind === ts.SyntaxKind.TrueKeyword ||
    n.kind === ts.SyntaxKind.FalseKeyword
  ) {
    return n.getText(sf);
  }
  return null;
}

type Scope = Record<string, unknown>;

function loadLiterals(file: string): Scope {
  const src = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(
    file,
    src,
    ts.ScriptTarget.ES2022,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const items: { name: string; text: string }[] = [];
  for (const st of sf.statements) {
    if (!ts.isVariableStatement(st)) continue;
    for (const d of st.declarationList.declarations) {
      if (!ts.isIdentifier(d.name) || !d.initializer) continue;
      const text = litText(sf, d.initializer);
      if (text) items.push({ name: d.name.text, text });
    }
  }
  if (!items.length) return {};
  const body = items.map((it) => `const ${it.name} = ${it.text};`).join("\n");
  return new Function(`${body}\nreturn { ${items.map((it) => it.name).join(", ")} };`)() as Scope;
}

function isLangMap(v: unknown): v is Record<(typeof LANGS)[number], unknown> {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const keys = Object.keys(v);
  return (
    LANGS.every((k) => keys.includes(k)) &&
    keys.every((k) => (LANGS as readonly string[]).includes(k))
  );
}

function placeholders(s: string) {
  return [...new Set([...s.matchAll(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g)].map((m) => m[1]))].sort();
}

function compare(path: string, nodes: Record<string, unknown>, gaps: string[]) {
  const kindOf = (v: unknown) =>
    v === null || v === undefined ? "null" : Array.isArray(v) ? "array" : typeof v;
  const kinds = LANGS.map((l) => kindOf(nodes[l]));
  if (new Set(kinds).size > 1) {
    gaps.push(`${path} TYPE ${kinds.join("/")}`);
    return;
  }
  if (kinds[0] === "string") {
    for (const l of LANGS) {
      if (!String(nodes[l]).trim()) gaps.push(`${path} EMPTY ${l}`);
    }
    const sets = LANGS.map((l) => placeholders(String(nodes[l])).join(","));
    if (new Set(sets).size > 1) gaps.push(`${path} PH [${sets.join(" | ")}]`);
    return;
  }
  if (kinds[0] === "number" || kinds[0] === "boolean") return;
  if (kinds[0] === "array") {
    const rows = LANGS.map((l) => nodes[l] as unknown[]);
    const n = rows.map((row) => row.length);
    if (new Set(n).size > 1) {
      gaps.push(`${path} LEN ${n.join("/")}`);
      return;
    }
    for (let i = 0; i < n[0]; i++)
      compare(`${path}[${i}]`, Object.fromEntries(LANGS.map((l, li) => [l, rows[li][i]])), gaps);
    return;
  }
  if (kinds[0] === "object") {
    const objs = LANGS.map((l) => (nodes[l] || {}) as Record<string, unknown>);
    const keys = new Set(objs.flatMap((obj) => Object.keys(obj)));
    for (const k of [...keys].sort()) {
      const miss = LANGS.filter((l, li) => !Object.prototype.hasOwnProperty.call(objs[li], k));
      if (miss.length) {
        gaps.push(`${path}.${k} MISSING ${miss.join("+")}`);
        continue;
      }
      compare(`${path}.${k}`, Object.fromEntries(LANGS.map((l, li) => [l, objs[li][k]])), gaps);
    }
  }
}

function discover(value: unknown, path: string, gaps: string[], seen: Set<unknown>) {
  if (!value || typeof value !== "object") return;
  if (seen.has(value)) return;
  seen.add(value);
  if (isLangMap(value)) {
    compare(path, value, gaps);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, i) => {
      const label =
        item && typeof item === "object" && typeof (item as { name?: unknown }).name === "string"
          ? (item as { name: string }).name
          : String(i);
      discover(item, `${path}[${label}]`, gaps, seen);
    });
    return;
  }
  for (const [k, v] of Object.entries(value as Record<string, unknown>))
    discover(v, `${path}.${k}`, gaps, seen);
}

test("es pt en share keys, text and placeholders", () => {
  const files = walk("src");
  const recordFiles: string[] = [];
  const gaps: string[] = [];
  const seen = new Set<unknown>();
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    const wanted = src.includes("Record<AppLang") || EXTRA.has(file);
    if (src.includes("Record<AppLang")) recordFiles.push(file);
    if (!wanted) continue;
    const scope = loadLiterals(file);
    for (const [name, value] of Object.entries(scope)) {
      if (name === "es" || name === "en" || name === "pt") continue;
      discover(value, `${file}#${name}`, gaps, seen);
    }
  }
  assert.ok(recordFiles.some((f) => f.endsWith("i18n.ts")));
  assert.ok(recordFiles.some((f) => f.endsWith("seo.ts")));
  assert.ok(recordFiles.some((f) => f.endsWith("legal-eu.ts")));
  gaps.sort();
  assert.deepEqual(gaps, [...KNOWN_I18N_GAPS].sort());
});
