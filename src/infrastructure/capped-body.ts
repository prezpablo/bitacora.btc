type BodyStream = AsyncIterable<Uint8Array | string> & { destroy?: () => void };

/** Stream-read a request body and abort past the cap. Missing Content-Length is rejected. */
export async function readCappedBody(
  headers: { get(name: string): string | null },
  req: BodyStream | undefined,
  cap: number,
): Promise<Uint8Array | null> {
  if (!req) return null;
  const raw = headers.get("content-length");
  if (raw == null || raw.trim() === "") return null;
  const declared = Number(raw);
  if (!Number.isInteger(declared) || declared < 0 || declared > cap) return null;
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > cap) {
      req.destroy?.();
      return null;
    }
    chunks.push(buf);
  }
  if (total !== declared) return null;
  return new Uint8Array(Buffer.concat(chunks, total));
}
