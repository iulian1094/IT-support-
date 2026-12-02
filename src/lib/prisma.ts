import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function resolveDatabaseUrl(): string {
  const envUrl = process.env.DATABASE_URL?.trim();

  // PostgreSQL or any non-SQLite URL: pass through directly
  if (envUrl && !envUrl.startsWith("file:")) {
    return envUrl;
  }

  const isServerless = Boolean(
    process.env.NETLIFY ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.VERCEL
  );

  // On read-only serverless runtimes (Netlify / AWS Lambda), copy bundled SQLite DB to writable /tmp
  if (isServerless) {
    const tmpDbPath = "/tmp/marelvi-dev.db";
    if (!fs.existsSync(tmpDbPath)) {
      const candidates = [
        path.resolve(process.cwd(), "prisma/dev.db"),
        path.resolve("/var/task/prisma/dev.db"),
        path.resolve(__dirname, "../../../prisma/dev.db"),
      ];
      for (const src of candidates) {
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, tmpDbPath);
          break;
        }
      }
    }
    return `file:${tmpDbPath}`;
  }

  if (envUrl) {
    return envUrl;
  }

  return `file:${path.resolve(process.cwd(), "prisma/dev.db")}`;
}

function createPrismaClient(): PrismaClient {
  const url = resolveDatabaseUrl();
  return new PrismaClient({
    datasources: {
      db: { url },
    },
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
