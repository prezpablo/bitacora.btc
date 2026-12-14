import { socialsFromCsv } from "./map-csv.ts";
import { keyFromUrl, SOCIALS, type SocialKey } from "./socials.ts";
import { proofOnDeclaredMedium } from "./verify.ts";

export type ProofLink = { key?: string; url: string };

/** https links only. A mailto or a bare handle cannot host the public code. */
export function httpsLinks<T extends { url: string }>(links: T[] | null | undefined): T[] {
  return (links ?? []).filter((l) => /^https?:\/\//i.test((l.url || "").trim()));
}

/**
 * Links already on the listing, before this edit.
 * A Bitácora row wins, even when it has no links (the editor cleared them, or it never had any).
 * With no row, BTC Map still counts: the bundled profile, then the catalog, then the merchant record.
 * Links the editor adds in the same edit are not an input. They must not count.
 */
export function linksBeforeEdit(src: {
  row?: { socials?: string } | null;
  profile?: { socials?: string } | null;
  catalog?: ProofLink[] | null;
  merchant?: ProofLink[] | null;
}): ProofLink[] {
  if (src.row) return httpsLinks(socialsFromCsv(src.row.socials || ""));
  const fromProfile = src.profile ? httpsLinks(socialsFromCsv(src.profile.socials || "")) : [];
  if (fromProfile.length) return fromProfile;
  const fromCatalog = httpsLinks(src.catalog);
  if (fromCatalog.length) return fromCatalog;
  return httpsLinks(src.merchant);
}

export function editProofCanStart(existing: ProofLink[] | null | undefined) {
  return httpsLinks(existing).length > 0;
}

/** Short labels for the networks or sites that may carry the code. */
export function editProofList(existing: ProofLink[] | null | undefined): string {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const link of httpsLinks(existing)) {
    const key = (link.key || keyFromUrl(link.url)) as SocialKey;
    let label = "";
    if (key === "web") {
      try {
        label = new URL(link.url).hostname.replace(/^www\./, "");
      } catch {
        label = "";
      }
    } else {
      label = SOCIALS.find((s) => s.key === key)?.label || key;
    }
    const id = label.toLowerCase();
    if (!label || seen.has(id)) continue;
    seen.add(id);
    out.push(label);
  }
  return out.join(", ");
}

export type EditProofGate = "ok" | "nolinks" | "medium";

/**
 * An edit is proved only on a network or site the listing already had.
 * `proposed` is accepted so callers can pass the form payload and tests can show it is ignored.
 */
export function editProofGate(
  proof: string,
  existing: ProofLink[] | null | undefined,
  _proposed?: ProofLink[] | null,
): EditProofGate {
  const prior = httpsLinks(existing);
  if (!prior.length) return "nolinks";
  if (!proofOnDeclaredMedium(proof, prior)) return "medium";
  return "ok";
}
