import "dotenv/config";
import { defineConfig } from "prisma/config";
import { resolveMigrateDatabaseUrl } from "./lib/database-url";

/**
 * Vercel + Supabase often inject POSTGRES_* without DATABASE_URL.
 * `prisma generate` loads this file before scripts/prisma-migrate-deploy.sh runs.
 */
export default defineConfig({
  datasource: {
    url: resolveMigrateDatabaseUrl(),
  },
  migrations: {
    seed: "npx tsx prisma/seeds/seed.ts",
  },
});