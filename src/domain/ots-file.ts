/** Detached OpenTimestamps serializer. No third-party OTS library. */

export const OTS_HEADER_MAGIC = Uint8Array.from([
  0x00, 0x4f, 0x70, 0x65, 0x6e, 0x54, 0x69, 0x6d, 0x65, 0x73, 0x74, 0x61, 0x6d, 0x70, 0x73, 0x00,
  0x00, 0x50, 0x72, 0x6f, 0x6f, 0x66, 0x00, 0xbf, 0x89, 0xe2, 0xe8, 0x84, 0xe8, 0x92, 0x94,
]);
export const OTS_MAJOR_VERSION = 1;
export const OP_SHA256 = 0x08;
export const OP_APPEND = 0xf0;
export const OP_PREPEND = 0xf1;
export const OP_SHA1 = 0x02;
export const OP_RIPEMD160 = 0x03;
export const ATT_TAG = 0x00;
export const FORK = 0xff;
export const PENDING_TAG = Uint8Array.from([0x83, 0xdf, 0xe3, 0x0d, 0x2e, 0xf9, 0x0c, 0x8e]);
export const BITCOIN_TAG = Uint8Array.from([0x05, 0x88, 0x96, 0x0d, 0x73, 0xd7, 0x19, 0x01]);

const MAX_DEPTH = 256;

type UnaryOp = { tag: number; arg?: undefined };
type BinaryOp = { tag: number; arg: Uint8Array };
type Op = UnaryOp | BinaryOp;

type Attestation = { tag: Uint8Array; payload: Uint8Array };

type Stamp = {
  attestations: Attestation[];
  ops: { op: Op; stamp: Stamp }[];
};

class Reader {
  i = 0;
  buf: Uint8Array;
  constructor(buf: Uint8Array) {
    this.buf = buf;
  }
  get left() {
    return this.buf.length - this.i;
  }
  u8(): number {
    if (this.i >= this.buf.length) throw new Error("truncated");
    return this.buf[this.i++]!;
  }
  bytes(n: number): Uint8Array {
    if (n < 0 || this.i + n > this.buf.length) throw new Error("truncated");
    const out = this.buf.subarray(this.i, this.i + n);
    this.i += n;
    return out;
  }
  varuint(): number {
    let value = 0;
    let shift = 0;
    for (;;) {
      const b = this.u8();
      value |= (b & 0x7f) << shift;
      if ((b & 0x80) === 0) return value;
      shift += 7;
      if (shift > 28) throw new Error("varuint");
    }
  }
  varbytes(max: number): Uint8Array {
    const n = this.varuint();
    if (n > max) throw new Error("varbytes");
    return this.bytes(n);
  }
}

function writeVaruint(out: number[], value: number) {
  if (value === 0) {
    out.push(0);
    return;
  }
  let n = value;
  while (n !== 0) {
    let b = n & 0x7f;
    n >>= 7;
    if (n !== 0) b |= 0x80;
    out.push(b);
  }
}

function writeVarbytes(out: number[], bytes: Uint8Array) {
  writeVaruint(out, bytes.length);
  for (const b of bytes) out.push(b);
}

function opKey(op: Op): string {
  const arg = op.arg ? [...op.arg].map((b) => b.toString(16).padStart(2, "0")).join("") : "";
  return `${op.tag.toString(16).padStart(2, "0")}:${arg}`;
}

function cmpBytes(a: Uint8Array, b: Uint8Array): number {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (a[i] !== b[i]) return a[i]! - b[i]!;
  }
  return a.length - b.length;
}

function attKey(att: Attestation): string {
  return `${[...att.tag].map((b) => b.toString(16).padStart(2, "0")).join("")}:${[...att.payload]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")}`;
}

function readOp(r: Reader, tag: number): Op {
  if (tag === OP_APPEND || tag === OP_PREPEND) return { tag, arg: r.varbytes(4096) };
  if (tag === OP_SHA256 || tag === OP_SHA1 || tag === OP_RIPEMD160) return { tag };
  throw new Error("op");
}

function writeOp(out: number[], op: Op) {
  out.push(op.tag);
  if (op.arg) writeVarbytes(out, op.arg);
}

function readAttestation(r: Reader): Attestation {
  const tag = r.bytes(8);
  const payload = r.varbytes(8192);
  return { tag: Uint8Array.from(tag), payload: Uint8Array.from(payload) };
}

function writeAttestation(out: number[], att: Attestation) {
  out.push(ATT_TAG);
  for (const b of att.tag) out.push(b);
  writeVarbytes(out, att.payload);
}

function emptyStamp(): Stamp {
  return { attestations: [], ops: [] };
}

function readStamp(r: Reader, depth: number): Stamp {
  if (depth > MAX_DEPTH) throw new Error("depth");
  const stamp = emptyStamp();
  const take = (tag: number) => {
    if (tag === ATT_TAG) stamp.attestations.push(readAttestation(r));
    else {
      const op = readOp(r, tag);
      stamp.ops.push({ op, stamp: readStamp(r, depth + 1) });
    }
  };
  let tag = r.u8();
  while (tag === FORK) {
    take(r.u8());
    tag = r.u8();
  }
  take(tag);
  return stamp;
}

function mergeStamp(into: Stamp, extra: Stamp) {
  for (const att of extra.attestations) {
    if (!into.attestations.some((row) => attKey(row) === attKey(att))) into.attestations.push(att);
  }
  for (const row of extra.ops) {
    const key = opKey(row.op);
    const found = into.ops.find((item) => opKey(item.op) === key);
    if (found) mergeStamp(found.stamp, row.stamp);
    else into.ops.push({ op: row.op, stamp: row.stamp });
  }
}

function writeStamp(out: number[], stamp: Stamp) {
  if (!stamp.attestations.length && !stamp.ops.length) throw new Error("empty");
  const attestations = [...stamp.attestations].sort((a, b) => {
    const tag = cmpBytes(a.tag, b.tag);
    return tag !== 0 ? tag : cmpBytes(a.payload, b.payload);
  });
  const ops = [...stamp.ops].sort((a, b) => {
    if (a.op.tag !== b.op.tag) return a.op.tag - b.op.tag;
    return cmpBytes(a.op.arg ?? new Uint8Array(), b.op.arg ?? new Uint8Array());
  });

  if (attestations.length > 1) {
    for (const att of attestations.slice(0, -1)) {
      out.push(FORK);
      writeAttestation(out, att);
    }
  }
  if (ops.length === 0) {
    writeAttestation(out, attestations[attestations.length - 1]!);
    return;
  }
  if (attestations.length > 0) {
    out.push(FORK);
    writeAttestation(out, attestations[attestations.length - 1]!);
  }
  for (const row of ops.slice(0, -1)) {
    out.push(FORK);
    writeOp(out, row.op);
    writeStamp(out, row.stamp);
  }
  const last = ops[ops.length - 1]!;
  writeOp(out, last.op);
  writeStamp(out, last.stamp);
}

export function parseCalendarTimestamp(bytes: Uint8Array): Stamp {
  const r = new Reader(bytes);
  const stamp = readStamp(r, 0);
  if (r.left !== 0) throw new Error("trailing");
  return stamp;
}

function stampHasBitcoin(stamp: Stamp): boolean {
  if (
    stamp.attestations.some(
      (att) =>
        att.tag.length === BITCOIN_TAG.length && att.tag.every((b, i) => b === BITCOIN_TAG[i]),
    )
  ) {
    return true;
  }
  return stamp.ops.some((row) => stampHasBitcoin(row.stamp));
}

export function calendarStampHasBitcoin(bytes: Uint8Array): boolean {
  return stampHasBitcoin(parseCalendarTimestamp(bytes));
}

export function serializeDetachedOts(input: {
  fileHash: Uint8Array;
  nonce: Uint8Array;
  calendars: Uint8Array[];
}): Uint8Array {
  if (input.fileHash.length !== 32) throw new Error("fileHash");
  if (input.nonce.length !== 16) throw new Error("nonce");
  if (input.calendars.length < 1) throw new Error("calendars");
  const merged = emptyStamp();
  for (const raw of input.calendars) mergeStamp(merged, parseCalendarTimestamp(raw));
  const out: number[] = [];
  for (const b of OTS_HEADER_MAGIC) out.push(b);
  out.push(OTS_MAJOR_VERSION);
  out.push(OP_SHA256);
  for (const b of input.fileHash) out.push(b);
  writeOp(out, { tag: OP_APPEND, arg: input.nonce });
  out.push(OP_SHA256);
  writeStamp(out, merged);
  return Uint8Array.from(out);
}

export function bytesToHex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function hexToBytes(hex: string): Uint8Array {
  if (hex.length % 2 !== 0 || /[^0-9a-f]/i.test(hex)) throw new Error("hex");
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}
