import { linksBeforeEdit, type ProofLink } from "@/domain/edit-proof";
import { parseMapCsv } from "@/domain/map-csv";
import { fetchMerchant } from "./btc-map";
import { catalogCommunityById } from "./catalog";
import { loadCommunityProfiles, loadMapCsvText } from "./map-csv-io";

/** Links the listing already has. A row in Bitácora wins. Otherwise BTC Map (profile, catalog, merchant). */
export async function linksAlreadyOnListing(id: string): Promise<ProofLink[]> {
  const listingId = id.trim();
  if (!listingId) return [];
  const row = parseMapCsv(await loadMapCsvText()).find((r) => r.id === listingId) ?? null;
  if (row) return linksBeforeEdit({ row });
  const profile = (await loadCommunityProfiles()).find((r) => r.id === listingId) ?? null;
  const catalog = profile?.socials?.trim() ? null : (catalogCommunityById(listingId)?.links ?? null);
  let merchant: ProofLink[] | null = null;
  const fromCatalog = !profile?.socials?.trim() && !(catalog && catalog.length);
  if (fromCatalog && !listingId.startsWith("btcmap:") && !listingId.startsWith("c:")) {
    merchant = (await fetchMerchant(listingId))?.links ?? null;
  }
  return linksBeforeEdit({ row: null, profile, catalog, merchant });
}
