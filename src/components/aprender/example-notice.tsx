import { ShieldCheck } from "lucide-react";
import { tCopy } from "@/content/aprender/copy";
import type { AppLang } from "@/lib/locale";

export function ExampleNotice({ lang }: { lang: AppLang }) {
  return (
    <div className="ap-example-notice">
      <ShieldCheck aria-hidden="true" size={24} strokeWidth={1.75} />
      <p>
        <strong>{tCopy(lang, "exampleTitle")}:</strong> {tCopy(lang, "exampleWarning")}
      </p>
    </div>
  );
}
