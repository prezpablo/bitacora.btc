import { editProofCanStart, httpsLinks, type ProofLink } from "./edit-proof.ts";
import { proofOnDeclaredMedium } from "./verify.ts";

/** Community listings use `c:` or `btcmap:`. Shops use `node:`, `osm:`, `local:`, and similar. */
export function listingIsCommunity(id: string, tipo?: string, communityFlag?: boolean) {
  if (communityFlag) return true;
  if (tipo === "community") return true;
  const listingId = id.trim();
  return listingId.startsWith("c:") || listingId.startsWith("btcmap:");
}

export function listingIsMerchant(id: string, tipo?: string, communityFlag?: boolean) {
  return Boolean(id.trim()) && !listingIsCommunity(id, tipo, communityFlag);
}

/** Community vouch is only for a merchant whose listing still has no http(s) link. */
export function merchantMayUseCommunityVouch(opts: {
  listingId: string;
  tipo?: string;
  community?: boolean;
  merchantLinks: ProofLink[] | null | undefined;
}) {
  if (!listingIsMerchant(opts.listingId, opts.tipo, opts.community)) return false;
  return !editProofCanStart(opts.merchantLinks);
}

export type CommunityVouchGate = "ok" | "nolinks" | "medium" | "haslinks" | "notmerchant" | "vouch";

/**
 * Step 1: bind a vouching community to a linkless merchant.
 * `clientLinks` is accepted so callers can pass a form payload; it is ignored.
 */
export function communityVouchStartGate(opts: {
  listingId: string;
  tipo?: string;
  community?: boolean;
  merchantLinks: ProofLink[] | null | undefined;
  vouchCommunityId?: string;
  communityLinks?: ProofLink[] | null;
  clientLinks?: ProofLink[] | null;
}): CommunityVouchGate {
  void opts.clientLinks;
  if (!listingIsMerchant(opts.listingId, opts.tipo, opts.community)) return "notmerchant";
  if (editProofCanStart(opts.merchantLinks)) return "haslinks";
  const communityId = (opts.vouchCommunityId || "").trim();
  if (!communityId) return "nolinks";
  if (!editProofCanStart(opts.communityLinks)) return "vouch";
  return "ok";
}

/**
 * Step 2: the CARGA URL must sit on a pre-existing http(s) link of the bound community.
 * Links added on the merchant form, or sent by the client for the community, do not count.
 */
export function communityVouchProofGate(
  proof: string,
  communityLinks: ProofLink[] | null | undefined,
  _clientLinks?: ProofLink[] | null,
): CommunityVouchGate {
  const prior = httpsLinks(communityLinks);
  if (!prior.length) return "vouch";
  if (!proofOnDeclaredMedium(proof, prior)) return "medium";
  return "ok";
}
