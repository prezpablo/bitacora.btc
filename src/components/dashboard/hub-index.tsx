import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { LEARN_SECTION_IDS, hubChipOn, learnChipId, learnSectionInPort, sectionLabel, type NavItem } from "@/domain/nav";
import { useT, type CopyKey } from "@/lib/i18n";
import { roomPortTop, scrollDeskTo } from "@/lib/desk-scroll";
import { cn } from "@/lib/utils";

/**
 * El hash no viaja al servidor. El primer pintado queda vacío, igual que el SSR,
 * y recién después se lee `location.hash`. El clic de la barra escribe el hash
 * con replaceState; el router no siempre se entera.
 */
function useDeskHash() {
  const routeHash = useRouterState({
    select: (s) => String(s.location.hash || "").replace(/^#/, ""),
  });
  const [hash, setHash] = useState("");
  useEffect(() => {
    const read = () => setHash(window.location.hash.replace(/^#/, ""));
    read();
    window.addEventListener("hashchange", read);
    window.addEventListener("bitacora-desk", read);
    return () => {
      window.removeEventListener("hashchange", read);
      window.removeEventListener("bitacora-desk", read);
    };
  }, []);
  useEffect(() => {
    const fromRoute = String(routeHash || "").replace(/^#/, "");
    const fromWindow = typeof window === "undefined" ? "" : window.location.hash.replace(/^#/, "");
    setHash(fromWindow || fromRoute);
  }, [routeHash]);
  return hash;
}

export function HubIndex({
  kicker,
  items,
  fallbackHash,
  parentHash,
}: {
  kicker: CopyKey;
  items: readonly NavItem[];
  fallbackHash: string;
  parentHash?: string;
}) {
  const t = useT();
  const urlHash = useDeskHash();
  const [visible, setVisible] = useState("");
  useEffect(() => {
    const tick = () => {
      const portTop = roomPortTop();
      const rows: { id: string; top: number; bottom: number }[] = [];
      for (const id of LEARN_SECTION_IDS) {
        const node = document.getElementById(id);
        if (!node || node.offsetParent === null) continue;
        const rect = node.getBoundingClientRect();
        rows.push({ id, top: rect.top, bottom: rect.bottom });
      }
      setVisible(learnSectionInPort(rows, portTop));
    };
    tick();
    const rooms = document.querySelectorAll(".scroll-free");
    rooms.forEach((room) => room.addEventListener("scroll", tick, { passive: true }));
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("hashchange", tick);
    window.addEventListener("bitacora-desk", tick);
    const ro = new ResizeObserver(tick);
    rooms.forEach((room) => ro.observe(room));
    const kicks = [80, 400, 1200].map((ms) => window.setTimeout(tick, ms));
    return () => {
      kicks.forEach((id) => window.clearTimeout(id));
      ro.disconnect();
      rooms.forEach((room) => room.removeEventListener("scroll", tick));
      window.removeEventListener("scroll", tick);
      window.removeEventListener("hashchange", tick);
      window.removeEventListener("bitacora-desk", tick);
    };
  }, []);
  const hash = learnChipId(visible || urlHash);
  return (
    <header className="sticky top-0 z-20 space-y-1 bg-background pb-1 sm:space-y-2 sm:pb-2">
      <p className="text-[10px] font-medium tracking-wide text-primary uppercase sm:text-xs">{t(kicker)}</p>
      <div className="chip-scroll">
      <nav aria-label={t(kicker)} className="chip-row">
        {items.map((item) => {
          const on = hubChipOn(hash, item.hash, fallbackHash, parentHash);
          return (
            <a
              key={item.id}
              href={`#${item.hash}`}
              data-tab={item.id}
              title={t(sectionLabel(item.id) || kicker)}
              aria-current={on ? "location" : undefined}
              onClick={() => {
                window.setTimeout(() => scrollDeskTo(item.hash), 50);
              }}
              className={cn(
                "chip no-underline",
                on ? "chip-on" : "chip-idle hover:text-foreground",
              )}
            >
              {t(sectionLabel(item.id) || kicker)}
            </a>
          );
        })}
      </nav>
      </div>
    </header>
  );
}