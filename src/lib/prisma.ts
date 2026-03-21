import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";
import { ENV } from "../config/env";

if (!ENV.databaseUrl) {
  throw new Error("DATABASE_URL not found in environment variables");
}

const adapter = new PrismaBetterSqlite3({
  url: ENV.databaseUrl,
});

export const prisma = new PrismaClient({ adapter });
