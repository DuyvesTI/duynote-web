import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import * as schema from "./schema";

export type AppDb = NodePgDatabase<typeof schema>;

interface GlobalDbState {
  dbPromise?: Promise<AppDb>;
}

const globalForDb = globalThis as unknown as GlobalDbState;

async function initDatabase(): Promise<AppDb> {
  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (
    databaseUrl &&
    (databaseUrl.startsWith("postgres://") || databaseUrl.startsWith("postgresql://"))
  ) {
    const pool = new Pool({
      connectionString: databaseUrl,
      max: 10,
      idleTimeoutMillis: 30_000,
    });
    return drizzlePg(pool, { schema });
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "DATABASE_URL (postgresql://...) es obligatorio en producción. Configura Neon o AWS RDS en las variables de entorno."
    );
  }

  const pgliteTarget = databaseUrl?.startsWith("pglite://")
    ? databaseUrl.replace("pglite://", "")
    : ".local-data/pglite";

  const resolvedPath =
    pgliteTarget === "memory"
      ? undefined
      : path.resolve(process.cwd(), pgliteTarget);

  if (resolvedPath) {
    fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
  }

  const pglite = new PGlite(resolvedPath);
  await pglite.waitReady;

  const migrationPath = path.resolve(
    process.cwd(),
    "drizzle",
    "0000_initial_saas.sql"
  );
  if (fs.existsSync(migrationPath)) {
    const sqlText = fs.readFileSync(migrationPath, "utf8");
    await pglite.exec(sqlText);
  }

  return drizzlePglite(pglite, { schema }) as unknown as AppDb;
}

export async function getDb(): Promise<AppDb> {
  if (!globalForDb.dbPromise) {
    globalForDb.dbPromise = initDatabase();
  }
  return globalForDb.dbPromise;
}

export * from "./schema";
