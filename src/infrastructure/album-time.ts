export function montevideoDay(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Montevideo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function montevideoCloseAt(now = new Date()): string {
  return `${montevideoDay(now)}T03:00:00Z`;
}
