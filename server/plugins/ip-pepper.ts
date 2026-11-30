import { definePlugin } from "nitro";
import { assertProductionIpPepper } from "../../src/infrastructure/ip-pepper";

/** Production must not listen if IP hashes would fall back to a public pepper. */
export default definePlugin(() => {
  try {
    assertProductionIpPepper();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  }
});
