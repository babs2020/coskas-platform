import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

// La plupart des hébergeurs Postgres managés (Render, Neon, Supabase...) exigent SSL
// pour les connexions externes. En local (docker/postgres sans TLS), on le désactive.
const useSSL = process.env.DATABASE_SSL === "true" || process.env.NODE_ENV === "production";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSSL ? { rejectUnauthorized: false } : undefined,
});

export const db = drizzle(pool, { schema });
