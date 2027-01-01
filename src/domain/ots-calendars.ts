/** Hosts named on the /legal third-party row. Server-side only. */
export const OTS_CALENDAR_HOSTS = [
  "a.pool.opentimestamps.org",
  "b.pool.opentimestamps.org",
  "a.pool.eternitywall.com",
  "ots.btc.catallaxy.com",
] as const;

export const OTS_ALLOWED_DOMAINS = [
  "opentimestamps.org",
  "eternitywall.com",
  "catallaxy.com",
] as const;

export function calendarDigestUrl(host: string): string {
  return `https://${host}/digest`;
}

export function calendarTimestampUrl(host: string, commitmentHex: string): string {
  return `https://${host}/timestamp/${commitmentHex}`;
}

export function hostAllowed(host: string): boolean {
  if (!(OTS_CALENDAR_HOSTS as readonly string[]).includes(host)) return false;
  return OTS_ALLOWED_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`));
}
