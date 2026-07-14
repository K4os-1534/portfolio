import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { parse } from "pg-connection-string";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    // Return a client without adapter for build-time type checking
    // This will fail at runtime if DB is actually needed
    return new PrismaClient();
  }

  const config = parse(connectionString);
  if (connectionString.includes("sslmode=")) {
    config.ssl = { rejectUnauthorized: false };
  }

  const pool = new Pool(config as any);
  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter } as any);
}

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
