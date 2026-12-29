import { tCopy } from "@/content/aprender/copy";
import { deepDiveFor, isHttpsUrl } from "@/content/aprender/deep-dive";
import type { AppLang } from "@/lib/locale";

export function DeepDive({ lang, moduleId }: { lang: AppLang; moduleId: string }) {
  const pack = deepDiveFor(lang, moduleId);
  if (!pack) return null;
  return (
    <details className="ap-deep rounded-md border border-[#8a847c] bg-white p-3">
      <summary className="ap-touch cursor-pointer font-bold">{tCopy(lang, "deepDiveTitle")}</summary>
      <ul className="mt-3 space-y-3">
        {isHttpsUrl(pack.docUrl) ? (
          <li>
            <a
              className="ap-deep-link"
              href={pack.docUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {tCopy(lang, "deepDiveDoc")}
              <span className="sr-only"> {tCopy(lang, "opensNewTab")}</span>
            </a>
          </li>
        ) : null}
        {pack.links.map((link) => (
          <li key={link.url + link.title}>
            <a className="ap-deep-link" href={link.url} target="_blank" rel="noopener noreferrer">
              {link.title}
              <span className="sr-only"> {tCopy(lang, "opensNewTab")}</span>
            </a>
            <p className="ap-muted text-sm">
              {tCopy(lang, "deepDiveLang", { lang: link.lang })} · {link.note}
            </p>
          </li>
        ))}
      </ul>
    </details>
  );
}
