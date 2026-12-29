import { tCopy } from "@/content/aprender/copy";
import type { AppLang } from "@/lib/locale";
import { SealImg } from "./seals";

export function ExampleNotice({ lang, notice }: { lang: AppLang; notice: string }) {
  return (
    <p className="flex flex-wrap items-center gap-2">
      <SealImg name="sello-datos-ejemplo" alt={tCopy(lang, "exampleBadge")} lang={lang} />
      <span className="ap-measure text-sm font-medium">{notice}</span>
    </p>
  );
}
