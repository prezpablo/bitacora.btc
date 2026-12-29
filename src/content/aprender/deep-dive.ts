import type { AppLang } from "@/lib/locale";
import pack from "./para-profundizar.json" with { type: "json" };

export type DeepDiveLink = {
  title: string;
  url: string;
  lang: string;
  note: string;
};

export type DeepDiveModule = {
  moduleId: string;
  docUrl: string;
  links: DeepDiveLink[];
};

type RawLink = {
  title: Record<AppLang, string>;
  url: Record<AppLang, string>;
  lang: Record<AppLang, string>;
  note: Record<AppLang, string>;
};

type RawModule = {
  moduleId: string;
  doc: string;
  links: RawLink[];
};

const MODULES = pack.modules as RawModule[];

export const TECH_DOCS_INDEX = "https://github.com/prezpablo/bitacora.btc/tree/main/docs/aprender";

export function isHttpsUrl(url: string): boolean {
  return url.startsWith("https://");
}

export function deepDiveFor(lang: AppLang, moduleId: string): DeepDiveModule | null {
  const row = MODULES.find((item) => item.moduleId === moduleId);
  if (!row) return null;
  const docUrl = `${pack.repoBase}${row.doc}`;
  if (!isHttpsUrl(docUrl)) return null;
  const links = row.links
    .map((link) => ({
      title: link.title[lang] || link.title.es,
      url: link.url[lang] || link.url.es,
      lang: link.lang[lang] || link.lang.es,
      note: link.note[lang] || link.note.es,
    }))
    .filter((link) => isHttpsUrl(link.url));
  return { moduleId, docUrl, links };
}

export function allDeepDiveUrls(): string[] {
  const urls = new Set<string>([TECH_DOCS_INDEX, pack.repoBase]);
  for (const row of MODULES) {
    urls.add(`${pack.repoBase}${row.doc}`);
    for (const link of row.links) {
      urls.add(link.url.es);
      urls.add(link.url.pt);
      urls.add(link.url.en);
    }
  }
  return [...urls];
}

export function sceneModuleId(sceneId: string): "u1" | "u2" | "u3" | null {
  if (sceneId.startsWith("u1-")) return "u1";
  if (sceneId.startsWith("u2-")) return "u2";
  if (sceneId.startsWith("u3-")) return "u3";
  return null;
}
