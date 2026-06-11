"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notify = notify;
exports.getRecentNotifications = getRecentNotifications;
const cuid2_1 = require("@paralleldrive/cuid2");
const db_server_1 = require("./db.server");
const idempotency_server_1 = require("./idempotency.server");
const websocket_server_1 = require("./websocket.server");
// ─── Functions ─────────────────────────────────────────────
/**
 * Create a notification, persist it, and broadcast via WebSocket.
 * Idempotency-safe: duplicate messageIds are rejected.
 */
async function notify(options) {
    const { operation, type, title, body, payload, userId } = options;
    try {
        const messageId = (0, cuid2_1.createId)();
        const payloadString = JSON.stringify(payload);
        // Idempotency check
        const { isDuplicate } = await (0, idempotency_server_1.checkAndMark)(messageId, operation, payloadString);
        if (isDuplicate) {
            return { success: false, reason: "DUPLICATE" };
        }
        // Persist to Notification table
        await db_server_1.prisma.notification.create({
            data: {
                messageId,
                type,
                title,
                body,
                payload: payloadString,
                userId: userId ?? null,
            },
        });
        // Broadcast via WebSocket
        const wsMessage = {
            messageId,
            operation: operation,
            type,
            title,
            body,
            payload,
            timestamp: new Date().toISOString(),
            serverId: process.env.SERVER_ID ?? "server-1",
        };
        (0, websocket_server_1.broadcast)(wsMessage);
        return { success: true, messageId };
    }
    catch (error) {
        console.error("[notifications.server] notify failed:", error);
        throw error;
    }
}
/**
 * Return the last 20 notifications, most recent first.
 * Includes the related user if present.
 */
async function getRecentNotifications() {
    try {
        return await db_server_1.prisma.notification.findMany({
            take: 20,
            orderBy: { createdAt: "desc" },
            include: { user: true },
        });
    }
    catch (error) {
        console.error("[notifications.server] getRecentNotifications failed:", error);
        throw error;
    }
}
//# sourceMappingURL=notifications.server.js.map