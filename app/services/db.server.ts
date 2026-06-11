import { PrismaClient } from "@prisma/client";

/**
 * Prisma client singleton.
 * Prevents multiple instances in development when module reloading occurs.
 */

declare const globalThis: {
  __prisma: PrismaClient | undefined;
} & typeof global;

function createPrismaClient(): PrismaClient {
  const client = new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

  client.$connect().catch((error: unknown) => {
    console.error("[db.server] Failed to connect to database:", error);
    process.exit(1);
  });

  return client;
}

export const prisma: PrismaClient =
  globalThis.__prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.__prisma = prisma;
}
