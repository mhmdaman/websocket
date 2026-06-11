"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkAndMark = checkAndMark;
exports.cleanup = cleanup;
exports.getIdempotencyLogs = getIdempotencyLogs;
const db_server_1 = require("./db.server");
const EXPIRY_HOURS = 24;
const CLEANUP_INTERVAL_MS = 60 * 60 * 1000; // 1 hour
/**
 * Check if a messageId has already been processed. If not, mark it.
 * Returns { isDuplicate: true } if already processed.
 * Returns { isDuplicate: false } if newly created.
 */
async function checkAndMark(messageId, operation, payload) {
    try {
        const existing = await db_server_1.prisma.idempotencyLog.findUnique({
            where: { messageId },
        });
        if (existing) {
            return { isDuplicate: true };
        }
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + EXPIRY_HOURS);
        await db_server_1.prisma.idempotencyLog.create({
            data: {
                messageId,
                operation,
                payload,
                status: "PROCESSED",
                expiresAt,
            },
        });
        return { isDuplicate: false };
    }
    catch (error) {
        // Handle race condition: unique constraint violation means another
        // process already inserted between our findUnique and create
        if (error instanceof Error &&
            error.message.includes("Unique constraint")) {
            return { isDuplicate: true };
        }
        console.error("[idempotency.server] checkAndMark failed:", error);
        throw error;
    }
}
/**
 * Delete all expired idempotency log entries.
 */
async function cleanup() {
    try {
        const result = await db_server_1.prisma.idempotencyLog.deleteMany({
            where: {
                expiresAt: {
                    lt: new Date(),
                },
            },
        });
        if (result.count > 0) {
            console.log(`[idempotency.server] Cleaned up ${result.count} expired entries`);
        }
    }
    catch (error) {
        console.error("[idempotency.server] Cleanup failed:", error);
    }
}
/**
 * Return the last 50 idempotency log records, most recent first.
 */
async function getIdempotencyLogs() {
    try {
        return await db_server_1.prisma.idempotencyLog.findMany({
            take: 50,
            orderBy: { processedAt: "desc" },
        });
    }
    catch (error) {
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
//# sourceMappingURL=idempotency.server.js.map