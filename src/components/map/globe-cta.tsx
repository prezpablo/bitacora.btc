import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Pega el bloque al borde inferior solo en móvil y solo mientras la sala del
 * globo sigue cubriendo ese borde. Al pasar a Aprender o al pie, vuelve al
 * flujo. En el mapa Leaflet este bloque no se monta.
 */
export function useGlobeCtaPin() {
  const ref = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const bar = ref.current;
    const section = bar?.closest("[data-room='mapa']");
    if (!bar || !(section instanceof HTMLElement)) return;

    const mq = window.matchMedia("(max-width: 39.99rem)");
    let raf = 0;
    let io: IntersectionObserver | null = null;

    const update = () => {
      raf = 0;
      if (!mq.matches) {
        setPinned((prev) => (prev ? false : prev));
        return;
      }
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const barH = bar.offsetHeight || 120;
      const slot = section.querySelector(".globe-slot")?.getBoundingClientRect();
      // La sala todavía pasa del borde inferior (si no, el bloque taparía Aprender o el pie).
      const sectionRemains = rect.bottom > vh - 4;
      // El lienzo ya quedó arriba de la barra: no se fija encima del globo.
      const canvasClear = !slot || slot.bottom <= vh - barH + 16;
      const next = sectionRemains && canvasClear;
      setPinned((prev) => (prev === next ? prev : next));
    };

    const schedule = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(update);
    };

    const listen = () => {
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      document.addEventListener("scroll", schedule, { capture: true, passive: true });
    };
    const silence = () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("scroll", schedule, { capture: true });
    };
    const arm = () => {
      io?.disconnect();
      io = null;
      silence();
      if (!mq.matches || typeof IntersectionObserver === "undefined") {
        update();
        return;
      }
      io = new IntersectionObserver(schedule, { threshold: [0, 0.01, 1] });
      io.observe(section);
      listen();
      schedule();
    };

    arm();
    mq.addEventListener("change", arm);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      io?.disconnect();
      silence();
      mq.removeEventListener("change", arm);
    };
  }, []);

  return { ref, pinned };
}

export function GlobeCta({
  joinLabel,
  enterLabel,
  joining = false,
  onJoin,
  onEnter,
  notice,
}: {
  joinLabel: string;
  enterLabel: string;
  joining?: boolean;
  onJoin?: () => void;
  onEnter?: () => void;
  notice?: ReactNode;
}) {
  const { ref, pinned } = useGlobeCtaPin();
  return (
    <div
      ref={ref}
      data-globe-cta=""
      data-pinned={pinned ? "true" : "false"}
      className={cn(
        "m-cta globe-cta flex shrink-0 flex-nowrap items-center justify-center gap-2 overflow-x-auto border-t border-border px-3 py-2 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:overflow-visible",
        pinned && "is-pinned",
      )}
    >
      {notice ? <div className="geo-ip-notice w-full px-1 pb-1 text-center text-xs text-pretty text-muted-foreground">{notice}</div> : null}
      <span className="hidden sm:block" />
      <button
        type="button"
        className="m-secondary h-9 shrink-0 whitespace-nowrap rounded-md bg-primary px-3 text-sm font-medium text-white disabled:opacity-60"
        onClick={onJoin}
        disabled={joining}
      >
        {joinLabel}
      </button>
      <button
        type="button"
        className="m-enter m-primary h-9 shrink-0 whitespace-nowrap rounded-md bg-primary px-3 text-sm font-medium text-white sm:justify-self-end"
        onClick={onEnter}
      >
        {enterLabel}
      </button>
    </div>
  );
}
