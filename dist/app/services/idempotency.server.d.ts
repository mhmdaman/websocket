import type { IdempotencyLog } from "@prisma/client";
/**
 * Check if a messageId has already been processed. If not, mark it.
 * Returns { isDuplicate: true } if already processed.
 * Returns { isDuplicate: false } if newly created.
 */
export declare function checkAndMark(messageId: string, operation: string, payload: string): Promise<{
    isDuplicate: boolean;
}>;
/**
 * Delete all expired idempotency log entries.
 */
export declare function cleanup(): Promise<void>;
/**
 * Return the last 50 idempotency log records, most recent first.
 */
export declare function getIdempotencyLogs(): Promise<IdempotencyLog[]>;
//# sourceMappingURL=idempotency.server.d.ts.map