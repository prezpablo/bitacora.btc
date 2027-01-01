/**
 * Album store in its own SQLite file (data/album.sqlite).
 * D-SQL-ONE keeps a single writer on bitacora.sqlite; this file is separate so the
 * web process and the album timer never open bitacora.sqlite as a second writer.
 * Both album processes use WAL and busy_timeout on album.sqlite only.
 */
import { createRequire } from "node:module";
import { chmodSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

type Stmt = {
  run: (...args: unknown[]) => unknown;
  get: (...args: unknown[]) => Record<string, unknown> | undefined;
  all: (...args: unknown[]) => Record<string, unknown>[];
};

type SqliteDb = {
  exec: (sql: string) => void;
  prepare: (sql: string) => Stmt;
};

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA busy_timeout = 5000;
PRAGMA synchronous = NORMAL;
CREATE TABLE IF NOT EXISTS album_leaves (
  leaf_hash TEXT PRIMARY KEY,
  received_day TEXT NOT NULL,
  status TEXT NOT NULL,
  batch INTEGER
);
CREATE TABLE IF NOT EXISTS album_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS album_batches (
  batch INTEGER PRIMARY KEY,
  manifest_text TEXT NOT NULL,
  signature_hex TEXT NOT NULL,
  manifest_hash TEXT NOT NULL,
  closed_at TEXT NOT NULL,
  file_sha256 TEXT NOT NULL,
  nonce_hex TEXT NOT NULL,
  calendars_json TEXT NOT NULL,
  ots_pending BLOB,
  ots_upgraded BLOB,
  ots_status TEXT NOT NULL
);
`;

function dbPath() {
  const fromEnv = process.env.BITACORA_ALBUM_SQLITE?.trim();
  if (fromEnv) return fromEnv;
  return join(process.cwd(), "data", "album.sqlite");
}

let db: SqliteDb | null = null;
let openedPath = "";

export function albumSqlitePath() {
  return dbPath();
}

export function openAlbumSqlite(): SqliteDb {
  const path = dbPath();
  if (db && openedPath === path) return db;
  mkdirSync(dirname(path), { recursive: true });
  const req = createRequire(import.meta.url);
  const sqlite = req("node:sqlite") as { DatabaseSync: new (p: string) => SqliteDb };
  const opened = new sqlite.DatabaseSync(path);
  opened.exec(SCHEMA);
  chmodAlbumFiles(path);
  db = opened;
  openedPath = path;
  return opened;
}

function chmodAlbumFiles(path: string) {
  for (const file of [path, `${path}-wal`, `${path}-shm`]) {
    if (!existsSync(file)) continue;
    try {
      chmodSync(file, 0o600);
    } catch {
      /* best effort */
    }
  }
}

export function resetAlbumSqliteForTests() {
  db = null;
  openedPath = "";
}

export function albumTx<T>(fn: (d: SqliteDb) => T): T {
  const d = openAlbumSqlite();
  d.exec("BEGIN IMMEDIATE");
  try {
    const out = fn(d);
    d.exec("COMMIT");
    return out;
  } catch (err) {
    try {
      d.exec("ROLLBACK");
    } catch {
      /* empty */
    }
    throw err;
  }
}
