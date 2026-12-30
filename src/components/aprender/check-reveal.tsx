import { tCopy } from "@/content/aprender/copy";
import type { AppLang } from "@/lib/locale";

export function CheckReveal({
  lang,
  ok,
  correctLabel,
  why,
}: {
  lang: AppLang;
  ok: boolean;
  correctLabel: string;
  why?: string;
}) {
  return (
    <div className="space-y-2" aria-live="polite" aria-label={tCopy(lang, "resultAria")}>
      <p className={`rounded-md p-3 ${ok ? "ap-ok" : "ap-warn"}`}>
        <span aria-hidden="true">{ok ? "✓ " : "✕ "}</span>
        {ok ? tCopy(lang, "reviewRight") : tCopy(lang, "reviewWrong")}
      </p>
      <p className="ap-ok rounded-md p-3">
        <span aria-hidden="true">✓ </span>
        {tCopy(lang, "correctOption")}: {correctLabel}
        {why ? `. ${why}` : ""}
      </p>
    </div>
  );
}
