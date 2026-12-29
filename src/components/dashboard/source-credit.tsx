import type { ReactNode } from "react";
import type { SourceRef } from "@/domain/data-sources";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function SourceCredit({
  sources,
  extra,
  suffix,
  className,
}: {
  sources: SourceRef | SourceRef[];
  extra?: string;
  suffix?: ReactNode;
  className?: string;
}) {
  const t = useT();
  const list = (Array.isArray(sources) ? sources : [sources]).filter((s) => s.href.startsWith("https://"));
  if (!list.length) return null;
  return (
    <p data-source-credit="" className={cn("text-xs text-muted-foreground", className)}>
      {t("sourceCredit")}:{" "}
      {list.map((s, i) => (
        <span key={`${s.href}:${s.name}`}>
          {i > 0 ? " · " : null}
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("sourceCreditAria", { name: s.name })}
            className="underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {s.name}
          </a>
        </span>
      ))}
      {suffix}
      {extra ? ` · ${extra}` : null}
    </p>
  );
}
