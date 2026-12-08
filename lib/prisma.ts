import { PrismaClient } from "@/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const isProduction = process.env.NODE_ENV === "production";
const useRemoteDb =
  process.env.USE_REMOTE_DB === "true" ||
  (isProduction && process.env.USE_REMOTE_DB !== "false");

const dbUrl = useRemoteDb
  ? process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL!
  : process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL!;

const adapter = new PrismaLibSql({
  url: dbUrl,
  authToken: useRemoteDb ? process.env.TURSO_AUTH_TOKEN : undefined,
});

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;

