#!/usr/bin/env node
/** Daily album close and OTS upgrade. No-op unless the flag and key file are ready. */
import { albumFeatureReady } from "../src/infrastructure/album-enabled.ts";
import { closeAlbumBatch } from "../src/infrastructure/album-batch.ts";
import { upgradePendingAlbumProofs } from "../src/infrastructure/album-upgrade.ts";

if (!albumFeatureReady()) {
  process.exit(0);
}

const hour = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Montevideo",
  hour: "numeric",
  hourCycle: "h23",
}).format(new Date());
if (hour === "00" || hour === "0") {
  const closed = await closeAlbumBatch();
  if (!closed.ok) process.exit(1);
}
await upgradePendingAlbumProofs();
