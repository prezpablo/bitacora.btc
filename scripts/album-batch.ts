#!/usr/bin/env node
/** Album close catch-up and OTS upgrade. No-op unless the flag and key file are ready. */
import { albumFeatureReady } from "../src/infrastructure/album-enabled.ts";
import { albumCloseDue, closeAlbumBatch } from "../src/infrastructure/album-batch.ts";
import { upgradePendingAlbumProofs } from "../src/infrastructure/album-upgrade.ts";

if (!albumFeatureReady()) {
  process.exit(0);
}

if (albumCloseDue()) {
  const closed = await closeAlbumBatch();
  if (!closed.ok) process.exit(1);
}
await upgradePendingAlbumProofs();
