import { useRouterState } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useState } from "react";
import { sectorOf } from "@/domain/nav";
import { legalHref } from "@/lib/locale";
import { scrollDeskTo } from "@/lib/desk-scroll";

export function useDeskHash() {
  const hash = useRouterState({ select: (s) => s.location.hash });
  const search = useRouterState({ select: (s) => s.location.searchStr ?? s.location.search });
  const [deskHash, setDeskHash] = useState(() => {
    if (typeof window !== "undefined") {
      const fromWindow = window.location.hash.replace(/^#/, "");
      if (fromWindow) return fromWindow;
    }
    return String(hash || "").replace(/^#/, "") || "mapa";
  });
  useEffect(() => {
    const read = () => setDeskHash(window.location.hash.replace(/^#/, "") || "mapa");
    read();
    window.addEventListener("hashchange", read);
    window.addEventListener("bitacora-desk", read);
    return () => {
      window.removeEventListener("hashchange", read);
      window.removeEventListener("bitacora-desk", read);
    };
  }, []);
  useEffect(() => {
    const fromRoute = String(hash || "").replace(/^#/, "");
    const fromWindow = window.location.hash.replace(/^#/, "");
    setDeskHash(fromWindow || fromRoute || "mapa");
  }, [hash]);
  const tab = deskHash;
  const sector = sectorOf(tab);
  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-desk", sector);
  }, [sector]);
  useEffect(() => {
    const id = deskHash;
    if (!id) return;
    const t = window.setTimeout(() => scrollDeskTo(id), 80);
    return () => window.clearTimeout(t);
  }, [deskHash]);
  useEffect(() => {
    if (sector !== "llegar") return;
    window.dispatchEvent(new Event("resize"));
  }, [sector]);
  useEffect(() => {
    const h = deskHash;
    if (h === "legal" || h === "aviso" || h === "privacidad" || h === "cookies" || h === "accesibilidad" || h === "terminos") {
      window.location.replace(legalHref(h === "legal" ? "" : h, String(search || "")));
    }
  }, [deskHash, search]);
  return { deskHash, tab, sector, hash };
}
