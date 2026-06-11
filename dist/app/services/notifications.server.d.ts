import type { Notification } from "@prisma/client";
export interface NotifyOptions {
    operation: string;
    type: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
    title: string;
    body: string;
    payload: Record<string, unknown>;
    userId?: string;
}
export interface NotifyResult {
    success: boolean;
    messageId?: string;
    reason?: string;
}
/**
 * Create a notification, persist it, and broadcast via WebSocket.
 * Idempotency-safe: duplicate messageIds are rejected.
 */
export declare function notify(options: NotifyOptions): Promise<NotifyResult>;
/**
 * Return the last 20 notifications, most recent first.
 * Includes the related user if present.
 */
export declare function getRecentNotifications(): Promise<Notification[]>;
//# sourceMappingURL=notifications.server.d.ts.map