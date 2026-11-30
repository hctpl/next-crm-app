/**
 * Vercel build: Supabase injects POSTGRES_* but not always DATABASE_URL.
 * Prisma CLI and migrate scripts expect DATABASE_URL in the environment.
 */
import { resolveMigrateDatabaseUrl } from "../lib/database-url";

if (!process.env.DATABASE_URL?.trim()) {
  process.env.DATABASE_URL = resolveMigrateDatabaseUrl();
}