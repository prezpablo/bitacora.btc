const FLAG = "bitacora-storage";
/**
 * Versión del aviso de almacenamiento. No sigue la versión del texto legal.
 * Las elecciones guardadas siguen siendo «ok» o «min», sin número.
 * Subir esta cifra solo si cambian las claves de almacenamiento.
 */
export const STORAGE_NOTICE_VERSION = "1";
const EXTRA = ["bitacora-nick", "bitacora-map-csv-v1", "bitacora-places-v1", "bitacora-communities-v1"];
/** Local learning progress. Necessary (`min`); never written through `readExtra` / `writeExtra`. */
export const USER_DATA = ["bitacora-aprender-v1"];
export const USER_DATA_WIPED_EVENT = "bitacora:user-data-wiped";

function notifyUserDataWiped() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(USER_DATA_WIPED_EVENT));
}

export function storageChoice(): "unset" | "min" | "ok" {
  if (typeof window === "undefined") return "unset";
  const v = window.localStorage.getItem(FLAG);
  if (v === "ok" || v === "min") return v;
  return "unset";
}

export function extrasAllowed() {
  return storageChoice() === "ok";
}

export function setStorageChoice(v: "min" | "ok") {
  window.localStorage.setItem(FLAG, v);
  if (v === "min") wipeExtras();
}

export function wipeExtras() {
  if (typeof window === "undefined") return;
  for (const k of EXTRA) window.localStorage.removeItem(k);
}

/** Clears Cuaderno de Campo progress and other USER_DATA keys. Does not touch EXTRA or `bitacora-repaso-counted`. */
export function wipeUserData() {
  if (typeof window === "undefined") return;
  for (const k of USER_DATA) window.localStorage.removeItem(k);
  notifyUserDataWiped();
}

/** «Borrar datos de este navegador»: EXTRA + USER_DATA. Leaves `bitacora-repaso-counted` alone. */
export function wipeAllLocalData() {
  wipeExtras();
  wipeUserData();
}

export function readExtra(key: string, fallback: string) {
  if (!extrasAllowed()) return fallback;
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

export function writeExtra(key: string, value: string) {
  if (!extrasAllowed()) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* quota */
  }
}
