import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { bytesToHex, hexToBytes, serializeDetachedOts } from "./ots-file.ts";

test("detached serializer matches the official OpenTimestamps golden fixture", () => {
  const golden = JSON.parse(readFileSync(new URL("./fixtures/ots-golden.json", import.meta.url), "utf8")) as {
    fileHashHex: string;
    nonceHex: string;
    calendars: { hex: string }[];
    otsHex: string;
  };
  const ots = serializeDetachedOts({
    fileHash: hexToBytes(golden.fileHashHex),
    nonce: hexToBytes(golden.nonceHex),
    calendars: golden.calendars.map((row) => hexToBytes(row.hex)),
  });
  assert.equal(bytesToHex(ots), golden.otsHex);
  assert.equal(ots[0], 0x00);
  assert.equal(ots[31], 0x01);
  assert.equal(ots[32], 0x08);
});
