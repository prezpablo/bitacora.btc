import { editProofCanStart, editProofList, httpsLinks, type ProofLink } from "@/domain/edit-proof";
import { listingIsCommunity } from "@/domain/community-vouch";
import { communityIsPublic } from "@/domain/verify";
import { rankCommunityMatches } from "@/domain/map-search";
import { listBitacoraCommunities } from "./btc-map";
import { linksAlreadyOnListing } from "./listing-links";

export type VouchCommunity = {
  id: string;
  name: string;
  list: string;
  links: ProofLink[];
};

async function eligibleFromId(id: string, name: string, publicOk: boolean): Promise<VouchCommunity | null> {
  if (!id || !publicOk || !listingIsCommunity(id)) return null;
  const links = httpsLinks(await linksAlreadyOnListing(id));
  if (!editProofCanStart(links)) return null;
  return { id, name: name || id, list: editProofList(links), links };
}

/** Server-authoritative community + its pre-existing http(s) links. Client links are never an input. */
export async function resolveVouchCommunity(id: string): Promise<VouchCommunity | null> {
  const communityId = id.trim().slice(0, 120);
  if (!communityId) return null;
  const hit = (await listBitacoraCommunities()).find((c) => c.id === communityId);
  if (!hit) return null;
  return eligibleFromId(hit.id, hit.name, communityIsPublic(hit) && Number.isFinite(hit.lat) && Number.isFinite(hit.lon));
}

export async function searchVouchCommunityRows(q: string, limit = 8): Promise<Omit<VouchCommunity, "links">[]> {
  const needle = q.trim();
  const merged = (await listBitacoraCommunities()).filter(
    (c) => communityIsPublic(c) && Number.isFinite(c.lat) && Number.isFinite(c.lon),
  );
  const ranked = needle.length >= 2 ? rankCommunityMatches(merged, needle, Math.max(limit * 3, 12)) : merged.slice(0, 24);
  const out: Omit<VouchCommunity, "links">[] = [];
  for (const c of ranked) {
    const row = await eligibleFromId(c.id, c.name, true);
    if (!row) continue;
    out.push({ id: row.id, name: row.name, list: row.list });
    if (out.length >= limit) break;
  }
  return out;
}
