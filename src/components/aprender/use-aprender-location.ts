import { useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { APRENDER_SYNC_EVENT, parseAprenderPlace, type AprenderPlace } from "@/domain/aprender-nav";
import { readWindowPlace } from "@/lib/aprender-history";

/**
 * SSR y el primer pintado del cliente leen solo el search de la ruta.
 * El hash no viaja al servidor: se aplica después de hidratar.
 */
export function useAprenderLocation(): { place: AprenderPlace; hydrated: boolean } {
  const routeSearch = useRouterState({ select: (s) => s.location.search });
  const routePlace = parseAprenderPlace(
    routeSearch && typeof routeSearch === "object" ? (routeSearch as Record<string, unknown>) : {},
  );
  const [hydrated, setHydrated] = useState(false);
  const [clientPlace, setClientPlace] = useState<AprenderPlace | null>(null);

  useEffect(() => {
    const sync = () => setClientPlace(readWindowPlace());
    sync();
    setHydrated(true);
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    window.addEventListener(APRENDER_SYNC_EVENT, sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
      window.removeEventListener(APRENDER_SYNC_EVENT, sync);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    setClientPlace(readWindowPlace());
  }, [hydrated, routePlace]);

  return { place: hydrated && clientPlace ? clientPlace : routePlace, hydrated };
}
