import { ShieldCheck } from "lucide-react";
import { tCopy } from "@/content/aprender/copy";
import type { AppLang } from "@/lib/locale";

export function ExampleNotice({ lang, text }: { lang: AppLang; text?: string }) {
  return (
    <div className="ap-example-notice">
      <ShieldCheck aria-hidden="true" size={24} strokeWidth={1.75} />
      <p>
        {text ?? (
          <>
            <strong>{tCopy(lang, "exampleTitle")}:</strong> {tCopy(lang, "exampleWarning")}
          </>
        )}
      </p>
    </div>
  );
}
