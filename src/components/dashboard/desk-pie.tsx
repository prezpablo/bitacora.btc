import { DATOS, useAppLang, useT } from "@/lib/i18n";

export function DeskPie() {
  const uiLang = useAppLang();
  const t = useT();
  return (
    <section id="datos" className="scroll-mt-[var(--header-offset)] rounded-lg bg-card px-4 py-3 shadow-[var(--shadow-border)] sm:px-5">
      <details>
        <summary className="cursor-pointer text-sm font-medium text-foreground">
          {t("datosTitle")}
        </summary>
        <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">
          {DATOS[uiLang].map((block) => (
            <p key={block.title}>
              <span className="text-foreground">{block.title}.</span> {block.body}
            </p>
          ))}
        </div>
      </details>
    </section>
  );
}
