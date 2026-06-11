import { WebSocketServer, WebSocket } from "ws";
import { createId } from "@paralleldrive/cuid2";
import { prisma } from "./db.server";

// ─── Shared Types ──────────────────────────────────────────

export interface WebSocketMessage {
  messageId: string;
  operation:
    | "CONNECT"
    | "DISCONNECT"
    | "PING"
    | "PONG"
    | "ACK"
    | "USER_CREATED"
    | "USER_UPDATED"
    | "USER_DELETED"
    | "NOTIFICATION"
    | "DUPLICATE_DROPPED";
  type: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  title: string;
  body: string;
  payload: Record<string, unknown>;
  timestamp: string;
  serverId: string;
}

// ─── Global State (Singleton Protection via process) ────

// Extend Node's process object
declare global {
  namespace NodeJS {
    interface Process {
      __wssInstance?: WebSocketServer;
      __clients?: Map<string, WebSocket>;
      __userRegistry?: Map<string, Map<string, WebSocket>>;
      __socketMetadata?: Map<WebSocket, { userId: string; deviceId: string; clientId: string }>;
    }
  }
}

const clients = process.__clients ?? new Map<string, WebSocket>();
const userRegistry = process.__userRegistry ?? new Map<string, Map<string, WebSocket>>();
const socketMetadata = process.__socketMetadata ?? new Map<WebSocket, { userId: string; deviceId: string; clientId: string }>();
let wssInstance = process.__wssInstance ?? null;

const WS_PORT = 3001;

if (process.env.NODE_ENV !== "production") {
  process.__clients = clients;
  process.__userRegistry = userRegistry;
  process.__socketMetadata = socketMetadata;
}

interface IncomingMessage {
  operation: string;
  messageId?: string;
  [key: string]: unknown;
}

// ─── Helpers ───────────────────────────────────────────────

function sendToSocket(ws: WebSocket, data: Record<string, unknown>): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

function parseMessage(raw: string): IncomingMessage | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null && "operation" in parsed) {
      return parsed as IncomingMessage;
    }
    return null;
  } catch {
    return null;
  }
}

// ─── WebSocket Server Singleton ────────────────────────────

export function getWebSocketServer(): WebSocketServer {
  if (wssInstance) {
    return wssInstance;
  }

  wssInstance = new WebSocketServer({ port: WS_PORT });
  console.log(`[websocket.server] WebSocket server started on port ${WS_PORT}`);
  if (process.env.NODE_ENV !== "production") {
    process.__wssInstance = wssInstance;
  }

  wssInstance.on("connection", (ws: WebSocket) => {
    const clientId = createId();
    clients.set(clientId, ws);

    // Persist connection record
    prisma.webSocketConnection
      .create({
        data: {
          clientId,
          status: "CONNECTED",
        },
      })
      .catch((err: unknown) => {
        console.error(
          "[websocket.server] Failed to save connection record:",
          err
        );
      });

    // Send CONNECT acknowledgement
    sendToSocket(ws, {
      operation: "CONNECT",
      clientId,
      timestamp: new Date().toISOString(),
    });

    console.log(`[websocket.server] Client connected: ${clientId}`);

        // ── Message handler ──
        ws.on("message", (rawData: Buffer | string) => {
          const raw =
            typeof rawData === "string" ? rawData : rawData.toString("utf-8");
          const message = parseMessage(raw);
    
          if (!message) {
            console.warn("[websocket.server] Received unparseable message");
            return;
          }
    
          // New IDENTIFY message handling to map device to user
          if (message.operation === "IDENTIFY") {
            const { userId, deviceId } = message as { userId?: string; deviceId?: string };
            if (!userId || !deviceId) {
              console.warn("[websocket.server] IDENTIFY missing userId or deviceId");
              return;
            }
    
            // Initialize user devices map if needed
            if (!userRegistry.has(userId)) {
              userRegistry.set(userId, new Map());
            }
    
            // Handle pre-existing sockets for this same device to prevent zombie sockets
            const existingSocket = userRegistry.get(userId)!.get(deviceId);
            if (existingSocket && existingSocket !== ws) {
              console.log(`[websocket.server] Closing old socket for user ${userId} device ${deviceId}`);
              existingSocket.close();
            }
    
            // Map socket in registry
            userRegistry.get(userId)!.set(deviceId, ws);
            socketMetadata.set(ws, { userId, deviceId, clientId });
    
            console.log(`[websocket.server] Device registered: User ${userId}, Device ${deviceId}`);
    
            sendToSocket(ws, {
              operation: "ACK",
              messageId: message.messageId || createId(),
              type: "SUCCESS",
              title: "Identified",
              body: `Successfully identified device ${deviceId} for user ${userId}`,
              timestamp: new Date().toISOString(),
            });
          }
    
          if (message.operation === "PING") {
            sendToSocket(ws, {
              operation: "PONG",
              timestamp: new Date().toISOString(),
            });
    
            prisma.webSocketConnection
              .update({
                where: { clientId },
                data: { lastPingAt: new Date() },
              })
              .catch((err: unknown) => {
                console.error(
                  "[websocket.server] Failed to update lastPingAt:",
                  err
                );
              });
          }
    
          if (message.operation === "ACK") {
            console.log(
              `[websocket.server] ACK received from ${clientId}:`,
              message.messageId ?? "unknown"
            );
          }
        });
    
        // ── Close handler ──
        ws.on("close", () => {
          clients.delete(clientId);
    
          // Clean up userRegistry and socketMetadata mappings
          const meta = socketMetadata.get(ws);
          if (meta) {
            const { userId, deviceId } = meta;
            const devices = userRegistry.get(userId);
            if (devices) {
              devices.delete(deviceId);
              if (devices.size === 0) {
                userRegistry.delete(userId);
              }
            }
            socketMetadata.delete(ws);
          }
    
          prisma.webSocketConnection
            .update({
              where: { clientId },
              data: { status: "DISCONNECTED" },
            })
            .catch((err: unknown) => {
              console.error(
                "[websocket.server] Failed to update disconnect status:",
                err
              );
            });
    
          console.log(`[websocket.server] Client disconnected: ${clientId}`);
        });

    // ── Error handler ──
    ws.on("error", (error: Error) => {
      console.error(
        `[websocket.server] Client error (${clientId}):`,
        error.message
      );
      clients.delete(clientId);
    });
  });

  wssInstance.on("error", (error: Error) => {
    console.error("[websocket.server] Server error:", error.message);
  });

  return wssInstance;
}

/**
 * Broadcast a message to ALL connected clients.
 * Skips clients whose readyState is not OPEN.
 */
export function broadcast(message: WebSocketMessage): void {
  const payload = JSON.stringify(message);

  clients.forEach((ws, clientId) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
    } else {
      console.warn(
        `[websocket.server] Skipping non-open client: ${clientId}`
      );
    }
  });
}


/**
 * Send a message to ONE specific client by clientId.
 */
export function broadcastToClient(
  clientId: string,
  message: WebSocketMessage
): void {
  const ws = clients.get(clientId);

  if (!ws) {
    console.warn(
      `[websocket.server] Client not found: ${clientId}`
    );
    return;
  }

  if (ws.readyState !== WebSocket.OPEN) {
    console.warn(
      `[websocket.server] Client not in OPEN state: ${clientId}`
    );
    return;
  }

  ws.send(JSON.stringify(message));
}

/**
 * Return the number of currently connected clients.
 */
export function getConnectedCount(): number {
  return clients.size;
}
/**
 * Send a message to all active devices of a specific user.
 */
export function sendToUser(userId: string, message: WebSocketMessage): void {
  const devices = userRegistry.get(userId);
  if (!devices) {
    console.warn(`[websocket.server] No active connections found for user: ${userId}`);
    return;
  }

  const payload = JSON.stringify(message);
  devices.forEach((ws, deviceId) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
    } else {
      console.warn(
        `[websocket.server] Skipping non-open client for user ${userId}, device ${deviceId}`
      );
    }
  });
}

// ─── Auto-start on import ──────────────────────────────────
getWebSocketServer();
