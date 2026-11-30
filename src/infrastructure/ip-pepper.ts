import { createHmac } from "node:crypto";

/** Local stand-in. Never used once the process is a production server. */
const DEV_FALLBACK = "bitacora.btc";

const NOT_A_SERVER = new Set(["build", "build:vps", "build:dev", "preview", "typecheck", "test"]);

export const MISSING_IP_PEPPER =
  "BITACORA_IP_PEPPER no está en el entorno del proceso. En el VPS, systemd la inyecta desde /etc/bitacora.env (EnvironmentFile) antes de ejecutar node. La app no abre ese archivo ni un .env del proyecto. Sin esa variable el servidor no arranca: el HMAC de las IP no puede usar un secreto público.";

/** True when this process is the production server, not a build or the test runner. */
export function productionServer(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.NODE_ENV !== "production") return false;
  const life = env.npm_lifecycle_event ?? "";
  if (NOT_A_SERVER.has(life)) return false;
  return true;
}

/** Pepper for IP HMACs. Production has no public fallback. */
export function resolveIpPepper(env: NodeJS.ProcessEnv = process.env): string {
  const pepper = env.BITACORA_IP_PEPPER?.trim();
  if (pepper) return pepper;
  if (productionServer(env)) throw new Error(MISSING_IP_PEPPER);
  const sqlite = env.BITACORA_SQLITE?.trim();
  return sqlite || DEV_FALLBACK;
}

/** Startup check: a production process must not continue without the pepper. */
export function assertProductionIpPepper(env: NodeJS.ProcessEnv = process.env): void {
  if (productionServer(env)) resolveIpPepper(env);
}

export function hashIp(raw: string, pepper: string): string {
  return createHmac("sha256", pepper).update(raw).digest("hex").slice(0, 24);
}
