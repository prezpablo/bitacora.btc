import { useEffect, useRef } from "react";
import {
  hashForPlace,
  headingIdForPlace,
  hrefForPlace,
  parseAprenderPlace,
  placeFromLegacyHash,
  searchFromPlace,
  type AprenderPlace,
} from "@/domain/aprender-nav";
import { langFromQuery } from "@/lib/locale";
import { scrollDeskTo } from "@/lib/desk-scroll";
import { readWindowPlace } from "@/lib/aprender-history";
import { useAprenderLocation } from "./use-aprender-location";

function placeKey(place: AprenderPlace) {
  return JSON.stringify(searchFromPlace(place));
}

function nearHeading(id: string) {
  const node = document.getElementById(id);
  if (!(node instanceof HTMLElement)) return false;
  const top = node.getBoundingClientRect().top;
  return top >= 0 && top < window.innerHeight * 0.45;
}

/**
 * Aterriza hashes viejos en search params, sin entrada extra.
 * En un cambio de paso, desplaza solo si el título no está ya a la vista.
 */
export function AprenderUrlSync() {
  const { place, hydrated } = useAprenderLocation();
  const lastKey = useRef<string>("");
  const landed = useRef(false);

  useEffect(() => {
    if (!hydrated || landed.current) return;
    landed.current = true;
    const hashPlace = placeFromLegacyHash(window.location.hash);
    const searchPlace = parseAprenderPlace(
      Object.fromEntries(new URLSearchParams(window.location.search).entries()),
    );
    if (hashPlace && searchPlace.kind === "hub" && !new URLSearchParams(window.location.search).get("aprender")) {
      const lang = langFromQuery(window.location.search);
      const hash = window.location.hash.replace(/^#/, "");
      window.history.replaceState(window.history.state, "", hrefForPlace(hashPlace, lang, hash));
      window.dispatchEvent(new Event("bitacora-aprender"));
    }
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const key = placeKey(place);
    if (key === lastKey.current) return;
    const first = lastKey.current === "";
    lastKey.current = key;
    if (place.kind === "hub") return;

    const hash = hashForPlace(place);
    const headingId = headingIdForPlace(place);
    if (!first && headingId && nearHeading(headingId)) return;
    if (first && hash && nearHeading(hash)) return;
    const target = place.kind === "area" && place.area === "lecturas" ? hash : hash === "laboratorio" ? "laboratorio" : hash;
    if (target) scrollDeskTo(target);
  }, [hydrated, place]);

  useEffect(() => {
    if (!hydrated) return;
    const onPop = () => {
      const next = readWindowPlace();
      if (next.kind === "hub") return;
      const headingId = headingIdForPlace(next);
      window.setTimeout(() => {
        if (headingId) document.getElementById(headingId)?.focus();
      }, 0);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [hydrated]);

  return null;
}

export function focusPlaceHeading(place: AprenderPlace) {
  const id = headingIdForPlace(place);
  if (!id) return;
  const node = document.getElementById(id);
  if (node instanceof HTMLElement) {
    if (!node.hasAttribute("tabindex")) node.tabIndex = -1;
    node.focus();
  }
}
