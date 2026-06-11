import type { Notification } from "@prisma/client";
import { createId } from "@paralleldrive/cuid2";
import { prisma } from "./db.server";
import { checkAndMark } from "./idempotency.server";
import { broadcast, sendToUser, type WebSocketMessage } from "./websocket.server";

// ─── Types ─────────────────────────────────────────────────

export interface NotifyOptions {
  messageId?: string; // Optional: client-provided ID for idempotency checks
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

// ─── Functions ─────────────────────────────────────────────

/**
 * Create a notification, persist it, and broadcast via WebSocket.
 * Idempotency-safe: duplicate messageIds are rejected.
 */
export async function notify(options: NotifyOptions): Promise<NotifyResult> {
  const { messageId: clientMessageId, operation, type, title, body, payload, userId } = options;

  try {
    const messageId = clientMessageId || createId();
    const payloadString = JSON.stringify(payload);

    // Idempotency check
    const { isDuplicate } = await checkAndMark(
      messageId,
      operation,
      payloadString
    );

    if (isDuplicate) {
      return { success: false, reason: "DUPLICATE" };
    }

    // Persist to Notification table
    await prisma.notification.create({
      data: {
        messageId,
        type,
        title,
        body,
        payload: payloadString,
        userId: userId ?? null,
      },
    });

    // Broadcast or target-deliver via WebSocket
    const wsMessage: WebSocketMessage = {
      messageId,
      operation: operation as WebSocketMessage["operation"],
      type,
      title,
      body,
      payload,
      timestamp: new Date().toISOString(),
      serverId: process.env.SERVER_ID ?? "server-1",
    };

    if (userId) {
      sendToUser(userId, wsMessage);
    } else {
      broadcast(wsMessage);
    }

    return { success: true, messageId };
  } catch (error: unknown) {
    console.error("[notifications.server] notify failed:", error);
    throw error;
  }
}

/**
 * Return the last 20 notifications, most recent first.
 * Includes the related user if present.
 */
export async function getRecentNotifications(): Promise<Notification[]> {
  try {
    return await prisma.notification.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: { user: true },
    });
  } catch (error: unknown) {
    console.error(
      "[notifications.server] getRecentNotifications failed:",
      error
    );
    throw error;
  }
}