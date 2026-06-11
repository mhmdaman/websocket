"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWebSocketServer = getWebSocketServer;
exports.broadcast = broadcast;
exports.broadcastToClient = broadcastToClient;
exports.getConnectedCount = getConnectedCount;
const ws_1 = require("ws");
const cuid2_1 = require("@paralleldrive/cuid2");
const db_server_1 = require("./db.server");
// ─── Internal State ────────────────────────────────────────
const clients = new Map();
let wssInstance = null;
const WS_PORT = 3001;
// ─── Helpers ───────────────────────────────────────────────
function sendToSocket(ws, data) {
    if (ws.readyState === ws_1.WebSocket.OPEN) {
        ws.send(JSON.stringify(data));
    }
}
function parseMessage(raw) {
    try {
        const parsed = JSON.parse(raw);
        if (typeof parsed === "object" && parsed !== null && "operation" in parsed) {
            return parsed;
        }
        return null;
    }
    catch {
        return null;
    }
}
// ─── WebSocket Server Singleton ────────────────────────────
function getWebSocketServer() {
    if (wssInstance) {
        return wssInstance;
    }
    wssInstance = new ws_1.WebSocketServer({ port: WS_PORT });
    console.log(`[websocket.server] WebSocket server started on port ${WS_PORT}`);
    wssInstance.on("connection", (ws) => {
        const clientId = (0, cuid2_1.createId)();
        clients.set(clientId, ws);
        // Persist connection record
        db_server_1.prisma.webSocketConnection
            .create({
            data: {
                clientId,
                status: "CONNECTED",
            },
        })
            .catch((err) => {
            console.error("[websocket.server] Failed to save connection record:", err);
        });
        // Send CONNECT acknowledgement
        sendToSocket(ws, {
            operation: "CONNECT",
            clientId,
            timestamp: new Date().toISOString(),
        });
        console.log(`[websocket.server] Client connected: ${clientId}`);
        // ── Message handler ──
        ws.on("message", (rawData) => {
            const raw = typeof rawData === "string" ? rawData : rawData.toString("utf-8");
            const message = parseMessage(raw);
            if (!message) {
                console.warn("[websocket.server] Received unparseable message");
                return;
            }
            if (message.operation === "PING") {
                sendToSocket(ws, {
                    operation: "PONG",
                    timestamp: new Date().toISOString(),
                });
                db_server_1.prisma.webSocketConnection
                    .update({
                    where: { clientId },
                    data: { lastPingAt: new Date() },
                })
                    .catch((err) => {
                    console.error("[websocket.server] Failed to update lastPingAt:", err);
                });
            }
            if (message.operation === "ACK") {
                console.log(`[websocket.server] ACK received from ${clientId}:`, message.messageId ?? "unknown");
            }
        });
        // ── Close handler ──
        ws.on("close", () => {
            clients.delete(clientId);
            db_server_1.prisma.webSocketConnection
                .update({
                where: { clientId },
                data: { status: "DISCONNECTED" },
            })
                .catch((err) => {
                console.error("[websocket.server] Failed to update disconnect status:", err);
            });
            console.log(`[websocket.server] Client disconnected: ${clientId}`);
        });
        // ── Error handler ──
        ws.on("error", (error) => {
            console.error(`[websocket.server] Client error (${clientId}):`, error.message);
            clients.delete(clientId);
        });
    });
    wssInstance.on("error", (error) => {
        console.error("[websocket.server] Server error:", error.message);
    });
    return wssInstance;
}
/**
 * Broadcast a message to ALL connected clients.
 * Skips clients whose readyState is not OPEN.
 */
function broadcast(message) {
    const payload = JSON.stringify(message);
    clients.forEach((ws, clientId) => {
        if (ws.readyState === ws_1.WebSocket.OPEN) {
            ws.send(payload);
        }
        else {
            console.warn(`[websocket.server] Skipping non-open client: ${clientId}`);
        }
    });
}
/**
 * Send a message to ONE specific client by clientId.
 */
function broadcastToClient(clientId, message) {
    const ws = clients.get(clientId);
    if (!ws) {
        console.warn(`[websocket.server] Client not found: ${clientId}`);
        return;
    }
    if (ws.readyState !== ws_1.WebSocket.OPEN) {
        console.warn(`[websocket.server] Client not in OPEN state: ${clientId}`);
        return;
    }
    ws.send(JSON.stringify(message));
}
/**
 * Return the number of currently connected clients.
 */
function getConnectedCount() {
    return clients.size;
}
// ─── Auto-start on import ──────────────────────────────────
getWebSocketServer();
//# sourceMappingURL=websocket.server.js.map