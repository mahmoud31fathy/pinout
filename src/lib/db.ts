import "server-only";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.");

// Next.js reloads modules in development, so the pool is kept on globalThis
// to avoid opening a new one on every save.
const store = globalThis as unknown as { sql?: postgres.Sql };

export const sql =
  store.sql ??
  postgres(url, {
    max: 5,
    prepare: false, // Supabase's transaction pooler does not support prepared statements.
  });

if (process.env.NODE_ENV !== "production") store.sql = sql;

export type Transaction = postgres.TransactionSql;
