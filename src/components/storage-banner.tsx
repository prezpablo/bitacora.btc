import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { setStorageChoice, storageChoice, wipeAllLocalData, wipeExtras } from "@/lib/storage-consent";
import { useT } from "@/lib/i18n";
import { legalHref } from "@/lib/locale";
import { cn } from "@/lib/utils";

const SEEN = "bitacora-storage-seen";

/** Una sola lectura por carga: Strict Mode no convierte la primera visita en compacta. */
let visitCompact: boolean | null = null;

function readVisitCompact() {
  if (visitCompact !== null) return visitCompact;
  try {
    visitCompact = sessionStorage.getItem(SEEN) === "1";
    sessionStorage.setItem(SEEN, "1");
  } catch {
    visitCompact = false;
  }
  return visitCompact;
}

export function StorageBanner() {
  const t = useT();
  const search = useRouterState({ select: (s) => s.location.searchStr ?? s.location.search });
  const [show, setShow] = useState(false);
  const [compact, setCompact] = useState(false);
  const barRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (storageChoice() !== "unset") return;
    setShow(true);
    setCompact(readVisitCompact());
  }, []);
  useEffect(() => {
    const el = barRef.current;
    if (!show || !el) {
      document.documentElement.style.setProperty("--storage-pad", "0px");
      return;
    }
    const apply = () => {
      const h = Math.ceil(el.getBoundingClientRect().height);
      document.documentElement.style.setProperty("--storage-pad", `calc(${h}px + env(safe-area-inset-bottom, 0px))`);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => {
      ro.disconnect();
      document.documentElement.style.setProperty("--storage-pad", "0px");
    };
  }, [show, compact]);
  if (!show) return null;
  return (
    <aside
      ref={barRef}
      id="storage-banner"
      role="region"
      aria-label={t("storeTitle")}
      data-compact={compact ? "1" : undefined}
      className={cn(
        "fixed inset-x-0 bottom-0 z-[85] border-t border-border bg-card shadow-[var(--shadow-border)]",
        compact ? "px-3 py-1.5 sm:px-6" : "px-3 py-2 sm:px-6",
      )}
    >
      <div
        className={cn(
          "mx-auto flex max-w-6xl",
          compact ? "flex-row items-center justify-between gap-2" : "flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3",
        )}
      >
        <p className={cn("text-pretty text-muted-foreground", compact ? "min-w-0 truncate text-xs" : "text-sm leading-tight")}>
          {compact ? t("storeTitle") : t("storeLead")}
          {compact ? null : (
            <>
              {" "}
              <a data-legal="cookies" href={legalHref("cookies", String(search || ""))} className="font-medium text-foreground underline underline-offset-2">
                {t("legalCookies")}
              </a>
              {" · "}
              <a data-legal="privacidad" href={legalHref("privacidad", String(search || ""))} className="font-medium text-foreground underline underline-offset-2">
                {t("legalPrivacy")}
              </a>
              .
            </>
          )}
        </p>
        <div className={cn("flex shrink-0 flex-wrap items-center gap-2", compact ? "" : "m-actions w-full sm:w-auto")}>
          <button
            type="button"
            className={cn(
              "h-9 rounded-md bg-elevated px-3 text-sm font-medium text-foreground shadow-[var(--shadow-border)]",
              !compact && "m-secondary",
            )}
            onClick={() => {
              setStorageChoice("min");
              wipeExtras();
              setShow(false);
            }}
          >
            {t("storeMin")}
          </button>
          <button
            type="button"
            className={cn("h-9 rounded-md bg-primary px-3 text-sm font-medium text-white", !compact && "m-primary")}
            onClick={() => {
              setStorageChoice("ok");
              setShow(false);
            }}
          >
            {t("storeOk")}
          </button>
          {compact ? null : (
            <button
              type="button"
              className="m-link h-9 rounded-md px-3 text-sm font-medium text-muted-foreground underline-offset-2 hover:underline"
              onClick={() => {
                wipeAllLocalData();
                setStorageChoice("min");
                setShow(false);
              }}
            >
              {t("storeWipe")}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
