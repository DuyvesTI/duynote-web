import fs from "node:fs";
import path from "node:path";
import pg from "pg";

const { Pool } = pg;

async function run() {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl || !databaseUrl.startsWith("postgres")) {
    console.error(
      "Error: Define DATABASE_URL=postgresql://... antes de ejecutar npm run db:migrate"
    );
    process.exit(1);
  }

  const migrationFile = path.resolve(
    process.cwd(),
    "drizzle",
    "0000_initial_saas.sql"
  );
  const sql = fs.readFileSync(migrationFile, "utf8");

  const pool = new Pool({ connectionString: databaseUrl });
  try {
    await pool.query(sql);
    console.log("Migración 0000_initial_saas.sql aplicada correctamente.");
  } finally {
    await pool.end();
  }
}

run().catch((err) => {
  console.error("Error ejecutando migración:", err);
  process.exit(1);
});
