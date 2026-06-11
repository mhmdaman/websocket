import type { IdempotencyLog } from "@prisma/client";
import { prisma } from "./db.server";

const EXPIRY_HOURS = 24;
const CLEANUP_INTERVAL_MS = 60 * 60 * 1000; // 1 hour

/**
 * Check if a messageId has already been processed. If not, mark it.
 * Returns { isDuplicate: true } if already processed.
 * Returns { isDuplicate: false } if newly created.
 */
export async function checkAndMark(
  messageId: string,
  operation: string,
  payload: string
): Promise<{ isDuplicate: boolean }> {
  try {
    const existing = await prisma.idempotencyLog.findUnique({
      where: { messageId },
    });

    if (existing) {
      return { isDuplicate: true };
    }

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + EXPIRY_HOURS);

    await prisma.idempotencyLog.create({
      data: {
        messageId,
        operation,
        payload,
        status: "PROCESSED",
        expiresAt,
      },
    });

    return { isDuplicate: false };
  } catch (error: unknown) {
    // Handle race condition: unique constraint violation means another
    // process already inserted between our findUnique and create
    if (
      error instanceof Error &&
      error.message.includes("Unique constraint")
    ) {
      return { isDuplicate: true };
    }
    console.error("[idempotency.server] checkAndMark failed:", error);
    throw error;
  }
}

/**
 * Delete all expired idempotency log entries.
 */
export async function cleanup(): Promise<void> {
  try {
    const result = await prisma.idempotencyLog.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });
    if (result.count > 0) {
      console.log(
        `[idempotency.server] Cleaned up ${result.count} expired entries`
      );
    }
  } catch (error: unknown) {
    console.error("[idempotency.server] Cleanup failed:", error);
  }
}

/**
 * Return the last 50 idempotency log records, most recent first.
 */
export async function getIdempotencyLogs(): Promise<IdempotencyLog[]> {
  try {
    return await prisma.idempotencyLog.findMany({
      take: 50,
      orderBy: { processedAt: "desc" },
    });
  } catch (error: unknown) {
    console.error("[idempotency.server] getIdempotencyLogs failed:", error);
    throw error;
  }
}

// --- Automatic cleanup on module load ---
const cleanupInterval = setInterval(() => {
  void cleanup();
}, CLEANUP_INTERVAL_MS);

// Prevent the interval from keeping the process alive
if (cleanupInterval.unref) {
  cleanupInterval.unref();
}

// Run an initial cleanup on load
void cleanup();
