import type { Community, MerchantLocal } from "@/domain";

/**
 * Firestore no está en este despliegue (no hay `VITE_FIREBASE_*` en el VPS) y el
 * SDK no entra al paquete. El mapa sigue en CSV + este dispositivo. Las funciones
 * de sync quedan como no-op para no cambiar el flujo de la UI.
 */
export function firebaseConfigured() {
  return false;
}

export function mergeLocals(a: MerchantLocal, b: MerchantLocal): MerchantLocal {
  const votes = new Map<string, MerchantLocal["votes"][number]>();
  for (const v of [...(a.votes || []), ...(b.votes || [])]) {
    const prev = votes.get(v.by);
    if (!prev || v.at >= prev.at) votes.set(v.by, v);
  }
  const newer = (b.updatedAt || b.listedAt || 0) >= (a.updatedAt || a.listedAt || 0) ? b : a;
  const older = newer === b ? a : b;
  return {
    ...older,
    ...newer,
    votes: [...votes.values()],
    listedAt: Math.min(a.listedAt || Date.now(), b.listedAt || Date.now()),
    removed: Boolean(a.removed || b.removed),
    logo: newer.logo || older.logo,
    hours: newer.hours || older.hours,
    pays: newer.pays || older.pays,
    links: newer.links?.length ? newer.links : older.links,
  };
}

export function mergeStores(local: Record<string, MerchantLocal>, remote: Record<string, MerchantLocal>) {
  const out = { ...local };
  for (const [id, row] of Object.entries(remote)) {
    out[id] = out[id] ? mergeLocals(out[id]!, row) : row;
  }
  return out;
}

export function mergeCommunities(local: Community[], remote: Community[]) {
  const map = new Map<string, Community>();
  for (const c of [...local, ...remote]) {
    const prev = map.get(c.id);
    if (!prev) {
      map.set(c.id, c);
      continue;
    }
    const votes = new Map<string, NonNullable<Community["votes"]>[number]>();
    for (const v of [...(prev.votes || []), ...(c.votes || [])]) {
      const last = votes.get(v.by);
      if (!last || v.at >= last.at) votes.set(v.by, v);
    }
    const newer = (c.createdAt || 0) >= (prev.createdAt || 0) ? c : prev;
    map.set(c.id, { ...prev, ...newer, votes: [...votes.values()] });
  }
  return [...map.values()];
}

export function listenPlaces(_onData: (rows: Record<string, MerchantLocal>) => void) {
  return () => {};
}

export function listenCommunities(_onData: (rows: Community[]) => void) {
  return () => {};
}

export async function upsertPlace(_id: string, _row: MerchantLocal) {
  return false;
}

export async function upsertCommunity(_row: Community) {
  return false;
}
