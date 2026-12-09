import "server-only";
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "./schema";

type Db = BetterSQLite3Database<typeof schema>;

const globalForDb = globalThis as unknown as { __rsvDb?: Db };

/**
 * Opens the SQLite database on first use and applies pending migrations.
 * The file lives at DATABASE_PATH (default: ./data/rubee-stone.sqlite).
 * Call this only inside request-time code (after `connection()`), never at module load,
 * so builds never touch the database.
 */
export function getDb(): Db {
  if (globalForDb.__rsvDb) return globalForDb.__rsvDb;

  const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "rubee-stone.sqlite");
  fs.mkdirSync(path.dirname(file), { recursive: true });

  const sqlite = new Database(file);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");

  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });

  globalForDb.__rsvDb = db;
  return db;
}
