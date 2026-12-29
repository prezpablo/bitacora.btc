import { useId, useState } from "react";
import {
  formatVouchDate,
  joinVouchFieldPhrases,
  parseVouchMeta,
  type VouchFieldKey,
  type VouchLang,
} from "@/domain/vouch-meta";
import { useAppLang, useT, type CopyKey } from "@/lib/i18n";

const FIELD_COPY: Record<VouchFieldKey, CopyKey> = {
  name: "vouchFieldName",
  description: "vouchFieldDescription",
  address: "vouchFieldAddress",
  notes: "vouchFieldNotes",
  logo: "vouchFieldLogo",
  hours: "vouchFieldHours",
  pays: "vouchFieldPays",
  socials: "vouchFieldSocials",
  pin: "vouchFieldPin",
};

export function VouchNote({ name, meta }: { name: string; meta?: string }) {
  const t = useT();
  const lang = useAppLang() as VouchLang;
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const history = parseVouchMeta(meta);
  const latest = history[0];

  function sentence(at: number, fields: VouchFieldKey[]) {
    const phrases = fields.map((key) => t(FIELD_COPY[key]));
    const joined = joinVouchFieldPhrases(phrases, lang);
    const date = formatVouchDate(at, lang);
    if (!joined || !date) return t("patchVouchLegacy");
    return t("patchVouchConfirmed", { name, fields: joined, date });
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        className="min-h-11 w-full rounded-md px-0 text-left text-sm text-pretty text-foreground underline decoration-muted-foreground/70 underline-offset-2"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        {t("patchVouchedBy", { name })}
      </button>
      <div id={panelId} hidden={!open} className="space-y-1">
        <p className="text-sm text-pretty text-muted-foreground">
          {latest ? sentence(latest.at, latest.fields) : t("patchVouchLegacy")}
        </p>
        {history.length > 1
          ? history.slice(1).map((entry) => (
              <p key={`${entry.at}-${entry.fields.join(",")}`} className="text-xs text-pretty text-muted-foreground">
                {sentence(entry.at, entry.fields)}
              </p>
            ))
          : null}
      </div>
    </div>
  );
}
