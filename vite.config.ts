import { execSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";
// @ts-expect-error JS plugin alongside the TS vite config
import { grokPwaPlugin } from "./scripts/grok-pwa-plugin.mjs";
// @ts-expect-error JS plugin alongside the TS vite config
import { appEnvPlugin } from "./scripts/app-env-plugin.mjs";
import { pickBuildRev, stampedRev } from "./scripts/build-rev.mjs";
import { isMigrationFile } from "./scripts/migration-plan.mjs";

/** The files `src/lib/db.ts` globs — same directory, same non-recursive scope. */
function hasGlobbedMigrations(root: string): boolean {
  try {
    return readdirSync(join(root, "migrations")).some(isMigrationFile);
  } catch {
    return false;
  }
}

/**
 * Finish PGLite bootstrap during dev-server setup (before traffic). Vite awaits
 * async `configureServer` hooks. Production: `src/lib/db` kicks `ensureDbReady`
 * on import.
 *
 * Vite awaiting the hook puts this on time-to-first-render, so an app with no
 * migrations — no schema to apply — skips it entirely rather than paying for a
 * PGLite instance it never queries.
 */
function sourceRev() {
  const env = process.env.SOURCE_REV || "";
  try {
    const sha = execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    return { env, git: sha };
  } catch {
    return { env, git: "" };
  }
}

function revPlugin(rev: { env: string; git: string }): Plugin {
  return {
    name: "bitacora-rev",
    transform(code, id) {
      const path = id.split("?")[0].replace(/\\/g, "/");
      if (!path.endsWith("/src/build-rev.ts")) return;
      const picked = pickBuildRev({ env: rev.env, git: rev.git, stamped: stampedRev(code) });
      return `export const BUILD_REV = ${JSON.stringify(picked)};\n`;
    },
  };
}

function pgliteBootstrapPlugin(): Plugin {
  return {
    name: "app-builder:pglite-bootstrap",
    apply: "serve",
    async configureServer(server) {
      if (!hasGlobbedMigrations(server.config.root)) return;
      try {
        const mod = (await server.ssrLoadModule("/src/lib/db.ts")) as {
          ensureDbReady?: () => Promise<void>;
        };
        if (typeof mod.ensureDbReady === "function") {
          await mod.ensureDbReady();
        }
      } catch (err) {
        console.error("[app-builder] DB bootstrap failed:", err);
        throw err;
      }
    },
  };
}

function globeStubOnServer(): Plugin {
  const stub = join(process.cwd(), "src/infrastructure/globe-stub.ts");
  const hit = (id: string) =>
    id === "react-globe.gl" ||
    id === "globe.gl" ||
    id === "three-globe" ||
    id === "three-render-objects" ||
    id.startsWith("react-globe.gl/") ||
    id.startsWith("globe.gl/") ||
    id.startsWith("three-globe/");
  return {
    name: "bitacora-globe-ssr-stub",
    enforce: "pre",
    apply: "build",
    resolveId(id) {
      const env = this.environment?.name;
      if (env !== "ssr" && env !== "nitro") return;
      if (hit(id)) return stub;
    },
  };
}

// `0.0.0.0:8080` is the live-preview contract — don't change host/port.
// The dev server starts once `src/router.tsx` and `src/routes/` exist — see
// AGENTS.md § "First scaffold".
export default defineConfig(({ command, isPreview }) => ({
  server: {
    host: "0.0.0.0",
    port: 8080,
    strictPort: true,
  },
  preview: {
    host: "127.0.0.1",
    port: 8081,
    strictPort: true,
  },
  resolve: { tsconfigPaths: true },
  optimizeDeps: {
    include: ["three", "react-globe.gl", "three-globe"],
  },
  ssr: {
    external: ["react-globe.gl", "three", "three-globe", "maplibre-gl", "@maplibre/maplibre-gl-leaflet", "node:sqlite"],
  },
  plugins: [
    revPlugin(sourceRev()),
    globeStubOnServer(),
    pgliteBootstrapPlugin(),
    // Dev-only /__app-env, read by scripts/check-auth-invariant.mjs.
    appEnvPlugin(),
    // PWA head + ?install=1 tutorial page; runs before Start/Nitro.
    grokPwaPlugin(),
    tailwindcss(),
    tanstackStart(),
    ...(command === "build" || isPreview
      ? [
          nitro({
            // Vercel = preview de Grok. En el VPS: NITRO_PRESET=node-server
            preset: process.env.NITRO_PRESET || "vercel",
            // Auto-registers server/middleware/* (the PWA install page +
            // manifest + head-tag middleware). Nitro v3 defaults serverDir to
            // false, so removing this silently unwires /?install=1 on deploys.
            serverDir: "./server",
          }),
        ]
      : []),
    viteReact(),
  ],
}));
