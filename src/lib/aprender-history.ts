import {
  APRENDER_SYNC_EVENT,
  hashForPlace,
  hrefForPlace,
  planAprenderHistory,
  resolveAprenderPlace,
  type AprenderPlace,
  type HistoryPlan,
} from "@/domain/aprender-nav";
import { langFromQuery, type AppLang } from "@/lib/locale";

export type AprenderNavigateMode = "push" | "replace";

function currentLang(): AppLang | undefined {
  try {
    return langFromQuery(window.location.search) ?? undefined;
  } catch {
    return undefined;
  }
}

export function readWindowPlace(): AprenderPlace {
  if (typeof window === "undefined") return { kind: "hub" };
  const params = new URLSearchParams(window.location.search);
  const raw: Record<string, unknown> = {};
  for (const key of ["aprender", "paso", "escena", "mitos", "lab", "lang"]) {
    const value = params.get(key);
    if (value !== null) raw[key] = value;
  }
  return resolveAprenderPlace(raw, window.location.hash);
}

function notify() {
  window.dispatchEvent(new Event(APRENDER_SYNC_EVENT));
  window.dispatchEvent(new Event("bitacora-desk"));
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

/**
 * Escribe la URL de Aprender. No empuja si el lugar no cambió.
 * Conserva `?lang=` y, en lecturas, el hash público para el scroll-spy.
 */
export function navigateAprender(
  next: AprenderPlace,
  options: { mode?: AprenderNavigateMode; hash?: string | null } = {},
): HistoryPlan {
  if (typeof window === "undefined") return "noop";
  const mode = options.mode ?? "push";
  const current = readWindowPlace();
  const plan = planAprenderHistory(current, next, mode);
  if (plan === "noop") return plan;

  const lang = currentLang() ?? null;
  const hash =
    options.hash === null
      ? ""
      : (options.hash ?? (next.kind === "hub" ? "" : hashForPlace(next))).replace(/^#/, "");
  const href = hrefForPlace(next, lang, hash || undefined);
  if (plan === "replace") window.history.replaceState(window.history.state, "", href);
  else window.history.pushState(window.history.state, "", href);
  notify();
  return plan;
}
