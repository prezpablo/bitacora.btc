import { useT } from "@/lib/i18n";

/** Hueco del globo con el mismo alto que la tarjeta ya montada. Evita el salto mientras carga react-globe.gl. */
export function GlobeFallback() {
  const t = useT();
  return (
    <div className="globe-fit overflow-hidden rounded-lg bg-white shadow-[var(--shadow-border)]" data-globe-slot="">
      <header className="shrink-0 px-1 py-1.5 sm:px-4 sm:py-3">
        <div className="globe-head mx-auto w-full max-w-3xl rounded-lg bg-white/75 px-1 py-1.5 text-center shadow-[0_0_0_1px_rgba(29,29,27,0.12)] backdrop-blur-[2px] sm:px-5 sm:py-2.5">
          <p className="font-display text-sm text-neutral-900 sm:text-2xl">{t("globeKicker")}</p>
          <p className="hidden text-[11px] text-neutral-600 sm:mt-0.5 sm:block sm:text-sm">{t("globeTitle")}</p>
        </div>
      </header>
      <div className="bit-globe globe-slot relative z-0 overflow-hidden bg-white" />
      <div className="globe-runway" aria-hidden="true" />
      <div
        data-globe-cta=""
        data-pinned="false"
        className="m-cta globe-cta flex shrink-0 flex-nowrap items-center justify-center gap-2 overflow-x-auto border-t border-border px-3 py-2 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:overflow-visible"
      >
        <span className="hidden sm:block" />
        <span className="m-secondary inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-primary px-3 text-sm font-medium text-white">
          {t("globeJoin")}
        </span>
        <span className="m-enter m-primary inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-primary px-3 text-sm font-medium text-white sm:justify-self-end">
          {t("globeSkip")}
        </span>
      </div>
    </div>
  );
}
