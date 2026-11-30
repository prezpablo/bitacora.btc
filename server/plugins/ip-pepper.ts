import { definePlugin } from "nitro";
import { assertProductionIpPepper } from "../../src/infrastructure/ip-pepper";

/**
 * Production must not listen if IP hashes would fall back to a public pepper.
 * systemd's EnvironmentFile=/etc/bitacora.env is already in process.env.
 * Do not read that file, or an app .env, from here.
 */
export default definePlugin(() => {
  try {
    assertProductionIpPepper(process.env);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  }
});
